#!/bin/sh
# tools/fps.sh <out-name> [MOBILE=1]: rides day 6 for a while, then times 4 s of frames (requestAnimationFrame): mean and p95 ms
node tools/drive.mjs tools/out/$1 "day=6&go&seed=3" 15000 '[[9000,"eval","(()=>{const t=[];let l=performance.now();const f=(n)=>{t.push(n-l);l=n;if(t.length<10000&&n<window.__t0+4000)requestAnimationFrame(f);else{t.sort((a,b)=>a-b);window.__dbg={frames:t.length,mean:+(t.reduce((a,b)=>a+b,0)/t.length).toFixed(1),p95:+t[Math.floor(t.length*.95)].toFixed(1)}}};window.__t0=performance.now();requestAnimationFrame(f)})()"]]' | tail -1
