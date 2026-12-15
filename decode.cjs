module.exports=function decode(b){
let a=Buffer.alloc(b.readUInt32LE(8)),p=16,j=0
while(p<b.length){
let c=b[p++];if(!c)break
if(c<64){b.copy(a,j,p,p+c);p+=c;j+=c}
else if(c<128){let n=(c&63)*256+b[p++]+4;a.fill(b[p++],j,j+n);j+=n}
else{let n=((c>>3)&15)+3,d=(c&7)*256+b[p++]+1;if(d>j)throw Error('distance');while(n--){a[j]=a[j-d];j++}}
}
if(j!==a.length||p>b.length)throw Error([j,a.length,p,b.length]);return a}
