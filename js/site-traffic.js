(function(){
  'use strict';
  if(window.KP_TRAFFIC||!['koepanda.com','www.koepanda.com'].includes(location.hostname))return;
  const configUrl=new URL('koepanda-cloud-config-301.165.js',document.currentScript.src);
  const sections={'/':'home','/index.html':'home','/hanzi-practice.html':'hanzi','/pre4.html':'pre4','/grade4.html':'grade4','/china-explore/':'china','/china-explore/index.html':'china','/practice-routes.html':'practice','/practice-session.html':'practice','/help-station.html':'help','/about.html':'about','/first-lesson.html':'practice'};
  let visitor, clientPromise;
  function visitorId(){
    if(visitor)return visitor;
    try{const key='kp-analytics-visitor-v1';visitor=localStorage.getItem(key);if(!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(visitor||'')){visitor=crypto.randomUUID();localStorage.setItem(key,visitor);}}catch(_){visitor=crypto.randomUUID();}
    return visitor;
  }
  async function getClient(){
    if(window.KP_ACCOUNT_API?.getClient)return window.KP_ACCOUNT_API.getClient();
    if(!clientPromise)clientPromise=(async()=>{
      if(!window.KP_CLOUD_CONFIG)await new Promise((resolve,reject)=>{const node=document.createElement('script');node.src=configUrl.href;node.onload=resolve;node.onerror=reject;document.head.append(node);});
      const config=window.KP_CLOUD_CONFIG;if(!config?.url||!config.publishableKey)return null;
      const {createClient}=await import('https://esm.sh/@supabase/supabase-js@2');
      return createClient(config.url,config.publishableKey,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:false}});
    })();
    return clientPromise;
  }
  async function record(section){
    try{
      const id=crypto.randomUUID(),client=await getClient();if(!client)return;
      const session=await client.auth.getSession();if(session.error)return;
      await client.rpc('kp_record_visit',{p_id:id,p_visitor:visitorId(),p_section:section});
    }catch(_){} // Analytics must never interrupt learning.
  }
  window.KP_TRAFFIC={enterPinyin:()=>{void record('pinyin');}};
  const section=sections[location.pathname];if(!section)return;
  let sent=false;
  function initial(){if(sent||document.prerendering||document.visibilityState==='hidden')return;sent=true;void record(section);}
  document.addEventListener('visibilitychange',initial);
  document.addEventListener('prerenderingchange',initial,{once:true});
  initial();
})();
