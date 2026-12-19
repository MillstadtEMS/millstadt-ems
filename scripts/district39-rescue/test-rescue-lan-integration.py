"""Actual Rescue Shift UI end-to-end across two Chromium pages using only a
software ordered-channel fixture (sandbox does not permit ICE host candidates)."""
from pathlib import Path
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from functools import partial
from threading import Thread
from playwright.sync_api import sync_playwright
import os
root=Path(__file__).resolve().parents[2]/"public/games/district39-rescue"
class Handler(SimpleHTTPRequestHandler):
    def log_message(self,*args):pass
server=ThreadingHTTPServer(("127.0.0.1",0),partial(Handler,directory=str(root)))
Thread(target=server.serve_forever,daemon=True).start()
try:
 with sync_playwright() as pw:
  br=pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),args=["--no-sandbox","--disable-dev-shm-usage"])
  ctx=br.new_context(viewport={"width":900,"height":768},has_touch=True)
  ctx.add_init_script(path=str(Path(__file__).with_name("rescue-lan-test-transport.js")))
  ctx.add_init_script("""Object.defineProperty(document,'hidden',{get:()=>false});""")
  errors=[]
  def openpg():
    p=ctx.new_page();p.on("pageerror",lambda e:errors.append(str(e)))
    p.goto(f"http://127.0.0.1:{server.server_port}/index.html")
    return p
  h,g=openpg(),openpg()
  sel=lambda p,k:p.locator('[data-rescue-lan="'+k+'"]')
  game=lambda p,k:p.locator('[data-id="'+k+'"]')
  def click(p,k):sel(p,k).click(timeout=12000)
  click(h,"open");click(h,"host")
  offer=sel(h,"offer");offer.wait_for(timeout=12000)
  click(g,"open");click(g,"join")
  sel(g,"invite").fill(offer.input_value());click(g,"create-reply")
  ans=sel(g,"answer");ans.wait_for(timeout=12000)
  sel(h,"reply").fill(ans.input_value());click(h,"host-connect")
  click(g,"return");click(h,"close")
  g.get_by_text("Disconnect from host").wait_for(timeout=12000)
  assert not game(g,"call-tower").count()
  game(h,"call-tower").click()
  game(g,"act-respond").wait_for()
  game(g,"act-respond").click()
  game(h,"act-tower-contact").wait_for(timeout=15000)
  game(g,"act-tower-contact").wait_for(timeout=15000)
  game(h,"act-tower-contact").click()
  game(g,"act-tower-team").wait_for(timeout=15000)
  game(g,"act-tower-team").click()
  game(h,"act-tower-reach").wait_for(timeout=15000)
  game(h,"act-tower-reach").click()
  game(g,"act-tower-return").wait_for(timeout=15000)
  game(g,"act-tower-return").click()
  game(h,"act-clear").wait_for(timeout=15000)
  game(h,"act-clear").click()
  h.get_by_text("Next call",exact=True).wait_for(timeout=15000)
  g.get_by_text("Waiting for the next dispatch.",exact=True).wait_for(timeout=15000)
  game(h,"home").click()
  game(g,"leave").wait_for(timeout=15000)
  game(h,"leave").click()
  game(g,"call-tower").wait_for(timeout=15000)
  assert not errors,errors
  print("PASS actual index.html: nearby host/guest pairing, host-only dispatch, alternating tower actions, completion and dispatch synchronization, guest disconnect recovery; software channel fixture",flush=True)
  br.close()
finally:server.shutdown()
