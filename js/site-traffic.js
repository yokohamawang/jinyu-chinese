(function(){
  'use strict';
  if(window.__kpPageViewSent||!['koepanda.com','www.koepanda.com'].includes(location.hostname))return;
  window.__kpPageViewSent=true;
  const script=document.currentScript;
  const configUrl=new URL('koepanda-cloud-config-301.165.js',script.src);
  async function record(){
    try{
      if(!window.KP_CLOUD_CONFIG){await new Promise((resolve,reject)=>{const node=document.createElement('script');node.src=configUrl.href;node.onload=resolve;node.onerror=reject;document.head.append(node);});}
      const config=window.KP_CLOUD_CONFIG;
      if(!config?.url||!config.publishableKey)return;
      await fetch(config.url+'/rest/v1/kp_page_views',{method:'POST',headers:{apikey:config.publishableKey,'Content-Type':'application/json',Prefer:'return=minimal'},body:JSON.stringify({id:crypto.randomUUID()}),credentials:'omit',referrerPolicy:'no-referrer',keepalive:true});
    }catch(_){} // Never affect navigation or learning.
  }
  if(document.prerendering)document.addEventListener('prerenderingchange',record,{once:true});else void record();
})();
