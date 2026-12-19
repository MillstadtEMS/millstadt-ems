"""Offline Canvas smoke test for original District 39 airway art.
Run with Playwright and CHROMIUM=/path/to/chromium. No patient media needed.
"""
import os
from pathlib import Path
from playwright.sync_api import sync_playwright

module = Path(__file__).resolve().parents[2]/"public/games/district39-rescue/airway-view.mjs"
html = """<!doctype html><canvas></canvas><script type=module>
import {renderAirway,AIRWAY_LANDMARKS} from "./airway-view.mjs";
window.art={renderAirway,AIRWAY_LANDMARKS};
</script>"""

def intercept(route):
    if route.request.url == "https://airway.test/":
        route.fulfill(content_type="text/html", body=html)
    elif route.request.url == "https://airway.test/airway-view.mjs":
        route.fulfill(content_type="text/javascript", path=str(module.resolve()))
    else:
        route.abort()

with sync_playwright() as pw:
    browser = pw.chromium.launch(executable_path=os.environ.get("CHROMIUM"),
        args=["--no-sandbox","--disable-dev-shm-usage"])
    page = browser.new_page()
    page.route("**/*",intercept)
    page.goto("https://airway.test/")
    page.wait_for_function("()=>!!window.art")
    counts = page.evaluate("""()=>{
      const {renderAirway,AIRWAY_LANDMARKS}=art;
      const canvas=document.querySelector('canvas'),ctx=canvas.getContext('2d',{willReadFrequently:true});
      const check=(value,why)=>{if(!value)throw Error(why)};
      let frames=0;
      const render=opts=>{
        const {width:w,height:h}=canvas;
        ctx.setTransform(2,0,0,2,4,5);ctx.globalAlpha=.75;ctx.lineWidth=7;
        const {hotspots}=renderAirway(ctx,opts);frames++;
        check(ctx.getTransform().e===4&&ctx.getTransform().d===2&&ctx.lineWidth===7&&ctx.globalAlpha===.75,"context state leaked");
        check(hotspots.length===(opts.route==="cric"&&!opts.quiz&&!opts.labels?0:4),"wrong landmark count");
        hotspots.forEach(({x,y,radius,id},i)=>{
          check(x>radius&&x<w-radius&&y>radius&&y<h-radius&&id===AIRWAY_LANDMARKS[i].id,"invalid target");
          for(const q of hotspots.slice(i+1))check(Math.hypot(x-q.x,y-q.y)>radius+q.radius,"overlapping targets");
        });
        let rgb=ctx.getImageData(0,0,w,h).data,signature=0;
        for(let i=0;i<rgb.length;i+=4*31)signature=(Math.imul(signature,31)+rgb[i]+rgb[i+1]*3+rgb[i+2]*5)>>>0;
        return signature;
      };
      for(const [width,height] of [[375,290],[375,375],[844,390],[1024,768]]){
        canvas.width=width;canvas.height=height;
        const picture=render({route:"oral"});
        check(picture!==render({route:"oral",variant:"partial"}),"missing restricted view");
        check(render({quiz:true,time:600})===render({quiz:true,time:4300}),"quiz drifted");
        const dots=AIRWAY_LANDMARKS.map(({id})=>render({quiz:id}));
        check(new Set(dots).size===4,"quiz markers must be unique");
        check(render({labels:true})!==picture,"missing labels");
        for(const route of ["oral","nasal","ng","cric"]){
          const insert=render({route,phase:"insert",progress:.72});
          const placed=render({route,phase:"placed"});
          const error=render({route,phase:"placed",variant:route==="ng"?"airway":route==="cric"?"difficult":"esophageal"});
          const secure=render({route,phase:"secure"});
          check(new Set([insert,placed,error,secure]).size===4,"states not distinct: "+route);
        }
      }
      return frames;
    }""")
    print(f"PASS {counts} rendered frames across 4 canvas sizes, 4 routes, landmark quiz, review labels, placement variants and context state")
    browser.close()
