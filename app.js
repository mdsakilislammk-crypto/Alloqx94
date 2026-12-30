const $ = id => document.getElementById(id);
const fmt = n => Number.isFinite(n) ? Number(n).toFixed(5).replace(/0+$/,"").replace(/\.$/,"") : "—";
const avg = a => a.reduce((x,y)=>x+y,0)/a.length;
function ema(values, period){let k=2/(period+1), e=values[0]; for(let i=1;i<values.length;i++) e=values[i]*k+e*(1-k); return e;}
function rsi(values, period=14){if(values.length<=period)return NaN;let gains=0,losses=0;for(let i=values.length-period;i<values.length;i++){let d=values[i]-values[i-1];if(d>0)gains+=d;else losses-=d;}if(losses===0)return 100;return 100-100/(1+(gains/period)/(losses/period));}
function evaluate(candles){
 const closed=candles.filter(c=>c.complete===true); if(closed.length<30)throw Error("Need at least 30 complete candles. Feed may still be warming up.");
 const closes=closed.map(c=>Number(c.close)); if(closes.some(x=>!Number.isFinite(x)))throw Error("Invalid candle values.");
 const e9=ema(closes.slice(-60),9),e21=ema(closes.slice(-80),21),rv=rsi(closes),last=closes.at(-1);
 const recent=closed.slice(-20),sup=Math.min(...recent.map(c=>Number(c.low))),res=Math.max(...recent.map(c=>Number(c.high)));
 const prev=closes.at(-2), momentum=last>prev?1:last<prev?-1:0;
 let buy=0,sell=0; if(e9>e21)buy++;else if(e9<e21)sell++;
 if(rv>=50&&rv<=70)buy++;else if(rv<=50&&rv>=30)sell++;
 if(momentum>0)buy++;else if(momentum<0)sell++;
 const nearSupport=(last-sup)/Math.max(res-sup,1e-12)<.22, nearResistance=(res-last)/Math.max(res-sup,1e-12)<.22;
 if(nearSupport)buy++;if(nearResistance)sell++;
 let side="WAIT",reason="Mixed confirmations. Wait for a clearer setup.";
 if(buy>=3&&buy>sell){side="BUY";reason="EMA trend, RSI and price/support confirmations lean upward."}
 if(sell>=3&&sell>buy){side="SELL";reason="EMA trend, RSI and price/resistance confirmations lean downward."}
 if(rv>70||rv<30){side="WAIT";reason="RSI is at an extreme; confirmation is required."}
 return {side,reason,score:Math.round(Math.max(buy,sell)/4*100),e9,e21,rv,last,sup,res,buy,sell};
}
async function loadSymbols(){
 try{
  const d=await fetch("/api/symbols").then(r=>r.json());if(!d.ok)throw Error(d.error||"Could not load symbols");
  const list=d.symbols||d.data||[]; $("symbol").innerHTML="";
  list.filter(s=>!s.status||s.status==="LIVE"||s.status==="live").forEach(s=>{let o=document.createElement("option");o.value=s.symbol||s.id;o.textContent=(s.symbol||s.id)+(s.payout!=null?` · ${s.payout}%`:"");$("symbol").append(o)});
  if(!$("symbol").options.length)throw Error("No live Quotex symbols returned.");
  $("status").textContent="Symbols loaded"; scan();
 }catch(e){$("status").textContent="Feed setup needed";$("detail").textContent=e.message}
}
async function scan(){
 const symbol=$("symbol").value;if(!symbol)return;
 $("status").textContent="Scanning…";
 try{
  const d=await fetch(`/api/candles?symbol=${encodeURIComponent(symbol)}`).then(r=>r.json());if(!d.ok)throw Error(d.error||"No candle data");
  if(d.sandbox)throw Error("Sandbox sample data detected; not live market data.");
  const x=evaluate(d.candles||[]);
  $("signal").textContent=x.side;$("signal").className="signal "+(x.side==="BUY"?"buy":x.side==="SELL"?"sell":"wait");
  $("reason").textContent=x.reason;$("score").textContent=x.score+"%";
  $("ema9").textContent=fmt(x.e9);$("ema21").textContent=fmt(x.e21);$("rsi").textContent=x.rv.toFixed(1);
  $("price").textContent=fmt(x.last);$("support").textContent=fmt(x.sup);$("resistance").textContent=fmt(x.res);
  $("bar").style.width=x.score+"%";$("status").textContent=`${symbol} · ${new Date().toLocaleTimeString("en-GB",{timeZone:"Asia/Dhaka"})} Dhaka`;
  $("detail").textContent=`${x.buy}/4 bullish and ${x.sell}/4 bearish checks. Only complete 15-second candles are evaluated.`;
 }catch(e){$("signal").textContent="WAITING";$("signal").className="signal wait";$("reason").textContent=e.message;$("status").textContent="Data unavailable"}
}
function clock(){$("clock").textContent="Dhaka time · "+new Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Dhaka",hour:"2-digit",minute:"2-digit",second:"2-digit"}).format(new Date())}
$("scan").addEventListener("click",scan);$("symbol").addEventListener("change",scan);setInterval(clock,1000);clock();loadSymbols();setInterval(scan,5000);
