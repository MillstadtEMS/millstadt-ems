export function read(key: string) {
  try {
    return localStorage.getItem("mems.arcade." + key) || "";
  } catch {
    return "";
  }
}

export function save(key: string, value: string | number) {
  try {
    localStorage.setItem("mems.arcade." + key, String(value));
  } catch {
    /* Private browsing can disable storage. */
  }
}
