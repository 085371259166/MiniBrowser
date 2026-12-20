
use serde::Deserialize;
use tauri::{Manager, WebviewUrl, WebviewWindowBuilder};

#[derive(Debug, Deserialize, Clone)]
struct Region { timezone: Option<String>, language: Option<String>, latitude: Option<f64>, longitude: Option<f64> }

fn injection_script(r: &Region) -> String {
    let tz = r.timezone.clone().unwrap_or("Asia/Jakarta".into());
    let lang = r.language.clone().unwrap_or("en-US".into());
    let lat = r.latitude.unwrap_or(0.0); let lon = r.longitude.unwrap_or(0.0);
    format!(r#"
    (()=>{{
      const TZ="{tz}", LANG="{lang}";
      const origDTF=Intl.DateTimeFormat;
      Intl.DateTimeFormat=function(l,o){{ o=o||{{}}; if(!o.timeZone) o.timeZone=TZ; return new origDTF(l||LANG,o); }};
      Intl.DateTimeFormat.prototype=origDTF.prototype;
      Intl.DateTimeFormat.supportedLocalesOf=origDTF.supportedLocalesOf;
      Object.defineProperty(navigator,'language',{{get:()=>LANG}});
      Object.defineProperty(navigator,'languages',{{get:()=>[LANG,LANG.split('-')[0]]}});
      if(navigator.geolocation){{
        navigator.geolocation.getCurrentPosition=(ok)=>ok({{coords:{{latitude:{lat},longitude:{lon},accuracy:50}},timestamp:Date.now()}});
        navigator.geolocation.watchPosition=(ok)=>{{navigator.geolocation.getCurrentPosition(ok);return 1;}};
      }}
      // Blokir WebRTC leak (IP asli tidak bocor lewat WebRTC)
      window.RTCPeerConnection=undefined; window.webkitRTCPeerConnection=undefined;
    }})();
    "#)
}

#[tauri::command]
async fn open_tab(app: tauri::AppHandle, url: String, region: Option<Region>) -> Result<(), String> {
    let label = format!("tab{}", std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_millis());
    let script = region.as_ref().map(injection_script).unwrap_or_default();
    WebviewWindowBuilder::new(&app, label, WebviewUrl::External(url.parse().map_err(|e| format!("{e}"))?))
        .title("MiniBrowser").inner_size(1280.0, 800.0)
        .initialization_script(&script)
        .build().map_err(|e| e.to_string())?;
    Ok(())
}
#[tauri::command] fn go_back(app: tauri::AppHandle){ if let Some(w)=app.get_webview_window("main"){ let _=w.eval("history.back()"); } }
#[tauri::command] fn go_forward(app: tauri::AppHandle){ if let Some(w)=app.get_webview_window("main"){ let _=w.eval("history.forward()"); } }

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run(){
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![open_tab, go_back, go_forward])
        .run(tauri::generate_context!()).expect("error running MiniBrowser");
}
