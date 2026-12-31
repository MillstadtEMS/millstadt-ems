// A disposable training box. No account data, operational APIs or persistence.
const vialSize = 10;
const names = ["Test Narc 1", "Test Narc 2", "Test Narc 3"];
const vials = n => n + (n === 1 ? " vial" : " vials");
const whole = (value, max) => Number.isInteger(value) && value >= 0 && value <= max;

export function newPracticeBox() {
  const stock = [4, 3, 2];
  let holder = "Test Medic A";
  let check = "pending";
  const recipient = () => holder === "Test Medic A" ? "Test Medic B" : "Test Medic A";
  return {
    get stock() { return stock.slice(); },
    get holder() { return holder; },
    get recipient() { return recipient(); },
    get check() { return check; },
    count(observed) {
      if (observed.length !== stock.length || !stock.every((_, i) => whole(observed[i], 9)))
        throw Error("Choose a count for every item.");
      const differences = stock.flatMap((expected, i) => expected === observed[i] ? [] :
        [names[i] + " counted " + observed[i] + ", expected " + expected]);
      check = differences.length ? "discrepancy" : "matched";
      return differences.length
        ? "Discrepancy. " + differences.join(". ") + ". Recount the box to continue."
        : "Count matched. " + vials(stock.reduce((a, b) => a + b)) + " verified by " + holder + ".";
    },
    use(item, amount, witnessed) {
      if (check === "discrepancy") throw Error("Resolve the discrepancy with a recount.");
      if (!whole(item, stock.length - 1) || !stock[item]) throw Error("Choose an available vial.");
      if (!whole(amount, vialSize)) throw Error("Choose how many test units were used.");
      const waste = vialSize - amount;
      if (waste && witnessed !== true) throw Error("Simulate a witness for this waste.");
      const id = "T" + (item + 1) + "-" + stock[item];
      stock[item]--;
      check = "pending";
      return names[item] + " · " + id + ". " + holder + " used " + amount + " test units and wasted " + waste + "." +
        (waste ? " Simulated witness confirmed." : "");
    },
    transfer(accepted) {
      if (check !== "matched") throw Error("Complete a matching box count first.");
      if (accepted !== true) throw Error("Simulate the receiving medic’s acceptance.");
      const previous = holder;
      holder = recipient();
      check = "pending";
      return "Test box 01 transferred from " + previous + " to " + holder + ". Acceptance simulated.";
    }
  };
}

export function mountPractice(document) {
  const $ = id => document.getElementById(id);
  const form = $("action"), modes = document.querySelectorAll("[data-mode]");
  let box = newPracticeBox();
  function element(tag, text) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    return node;
  }
  function select(id, label, options, hint = "") {
    const field = element("label"), description = element("span", label);
    if (hint) description.append(element("small", hint));
    const input = element("select");
    input.id = id;
    input.required = true;
    const prompt = element("option", "Select");
    prompt.value = "";
    input.append(prompt);
    options.forEach((name, i) => {
      if (name === "") return;
      const option = element("option", name);
      option.value = String(i);
      input.append(option);
    });
    field.append(description, input);
    form.append(field);
    return input;
  }
  function confirmStep(label) {
    const field = element("label"), input = element("input");
    input.type = "checkbox";
    input.id = "confirm";
    input.required = true;
    field.className = "confirm";
    field.append(input, element("span", label));
    form.append(field);
    return input;
  }
  function submit(label, run) {
    const button = element("button", label);
    button.type = "submit";
    form.append(button);
    form.onsubmit = event => {
      event.preventDefault();
      try {
        const result = run();
        const entry = element("li");
        const now = new Date();
        const time = element("time", now.toLocaleTimeString([], {hour:"numeric", minute:"2-digit"}));
        time.dateTime = now.toISOString();
        entry.append(time, element("span", result));
        $("history").prepend(entry);
        $("empty").hidden = true;
        render("count", result);
      } catch (error) {
        $("status").textContent = error.message;
      }
    };
  }
  function countForm() {
    form.append(element("h2", box.check === "discrepancy" ? "Recount the box" : "Inventory check"));
    form.append(element("p", "Select the number of vials you counted. Try a different count to test a discrepancy."));
    const fields = box.stock.map((amount, i) =>
      select("count-" + i, names[i], Array.from({length:10}, (_, n) => n), vials(amount) + " expected"));
    submit("Check test counts", () => box.count(fields.map(numeric)));
  }
  const numeric = field => field.value === "" ? NaN : Number(field.value);
  function renderUseForm() {
    form.append(element("h2", "Use & waste"));
    if (!box.stock.some(Boolean)) {
      form.append(element("p", "No test vials remain. Reset the test to start again."));
      return;
    }
    form.append(element("p", "One vial contains 10 fictional test units. Any unused units go to waste."));
    const item = select("item", "Vial", box.stock.map((n, i) => n ? names[i] + " (" + n + ")" : ""));
    const amount = select("amount", "Units used", Array.from({length:vialSize + 1}, (_, n) => n));
    const waste = element("p");
    waste.setAttribute("role", "status");
    form.append(waste);
    const witness = confirmStep("Simulate a second crew member witnessing the waste.");
    function update() {
      const remaining = vialSize - numeric(amount);
      waste.textContent = Number.isFinite(remaining) ? "Waste · " + remaining + " test units" : "";
      witness.parentElement.hidden = !(remaining > 0);
      witness.disabled = !(remaining > 0);
      witness.checked = false;
    }
    amount.onchange = item.onchange = update;
    update();
    submit("Record test vial", () => box.use(numeric(item), numeric(amount), witness.checked));
  }
  function transferForm() {
    form.append(element("h2", "Transfer custody"));
    if (box.check !== "matched") {
      form.append(element("p", "Verify the current vial count before transferring custody."));
      const count = element("button", "Count the box");
      count.type = "button";
      count.onclick = () => render("count");
      form.append(count);
      return;
    }
    form.append(element("p", "Transfer test box 01 from " + box.holder + " to " + box.recipient + "."));
    const accept = confirmStep("Simulate " + box.recipient + " accepting custody.");
    submit("Transfer test box", () => box.transfer(accept.checked));
  }
  function render(mode, message = "") {
    $("stock").textContent = vials(box.stock.reduce((a, b) => a + b));
    $("holder").textContent = box.holder;
    for (const button of modes) {
      button.setAttribute("aria-pressed", String(mode === button.dataset.mode));
      button.disabled = box.check === "discrepancy" && button.dataset.mode !== "count";
    }
    $("status").textContent = message || (box.check === "discrepancy" ? "Recount the box to resolve the discrepancy." : "");
    $("status").classList.toggle("alert", box.check === "discrepancy");
    form.replaceChildren();
    form.onsubmit = event => event.preventDefault();
    if (mode === "use") renderUseForm();
    else if (mode === "transfer") transferForm();
    else if (mode === "reset") {
      form.append(element("h2", "Reset this test?"), element("p", "This restores all test vials and clears practice activity."));
      const reset = element("button", "Reset test box"), cancel = element("button", "Cancel");
      reset.type = cancel.type = "button";
      reset.onclick = () => {
        box = newPracticeBox();
        $("history").replaceChildren();
        $("empty").hidden = false;
        render("count", "Test box reset.");
      };
      cancel.onclick = () => render("count");
      form.append(reset, cancel);
    } else countForm();
  }
  for (const button of modes) button.onclick = () => render(button.dataset.mode);
  $("reset").onclick = () => render("reset");
  render("count");
  $("workspace").hidden = false;
}

if (typeof document !== "undefined") mountPractice(document);
