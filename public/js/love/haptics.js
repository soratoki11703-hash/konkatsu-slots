// Best effort device vibration. Safari has no general Vibration API.
export function createHaptics({navigatorRef=globalThis.navigator,documentRef=globalThis.document}={}){
  function pulse(pattern){
    if(typeof navigatorRef?.vibrate!=='function'||documentRef?.visibilityState==='hidden'||navigatorRef.userActivation?.hasBeenActive===false)return false;
    try{return navigatorRef.vibrate(pattern)!==false;}catch{return false;}
  }
  function stop(){if(typeof navigatorRef?.vibrate==='function')try{navigatorRef.vibrate(0);}catch{}}
  documentRef?.addEventListener?.('visibilitychange',()=>{if(documentRef.visibilityState==='hidden')stop();});
  return {
    tap:()=>pulse(12),
    choice:()=>pulse(18),
    land(tier){return pulse(tier>=6?[35,30,35,30,70]:tier===5?[30,35,50]:tier===4?[18,25,24]:tier===3?18:9);},
    rush:()=>pulse([35,35,55,35,85]),
    freeze:()=>pulse([70,50,90]),
    stop
  };
}
