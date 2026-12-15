module.exports=function pack(a,header){
let b=Buffer.alloc(a.length*2+32);header.copy(b,0,0,16)
let p=16,h=new Int32Array(65536).fill(-1),prev=new Int32Array(a.length),lit=0
function hash(i){return ((a[i]*251+a[i+1])*251+a[i+2])&65535}
function flush(i){while(lit<i){let n=Math.min(63,i-lit);b[p++]=n;a.copy(b,p,lit,lit+n);p+=n;lit+=n}}
for(let i=0;i<a.length;){
let run=1;while(run<16387&&a[i+run]===a[i])run++
let len=2,d=0,limit=Math.min(18,a.length-i)
if(run<19)for(let j=h[hash(i)];j>=0&&i-j<=2048;j=prev[j]){
if(a[j+len]!==a[i+len])continue
let t=0;while(t<limit&&a[i+t]===a[j+t])t++
if(t>len){len=t;d=i-j-1;if(t==limit)break}}
let step=1
if(run>=4&&run>len+1){flush(i);b[p++]=64+((run-4)>>8);b[p++]=run-4;b[p++]=a[i];step=run;lit=i+step}
else if(len>=3){flush(i);b[p++]=128+((len-3)<<3)+(d>>8);b[p++]=d;step=len;lit=i+step}
for(let j=0;j<step;j++,i++){let x=hash(i);prev[i]=h[x];h[x]=i}}
flush(a.length);p=(p+16)&~15;b.writeUInt32LE(p,12);return b.subarray(0,p)}
