// o.f32 (1024x1468x5) -> atlas gris 2x2 de 512x734: nx ny / cobertura sombra
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
static float vn(float x,float y){int i=floorf(x),j=floorf(y);x-=i;y-=j;x=x*x*(3-2*x);y=y*y*(3-2*y);
#define Q(a,b) ({unsigned h=(unsigned)(i+a)*374761393u+(unsigned)(j+b)*668265263u;h=(h^(h>>13))*1274126177u;((h^(h>>16))&65535)/65535.f;})
 return (Q(0,0)*(1-x)+Q(1,0)*x)*(1-y)+(Q(0,1)*(1-x)+Q(1,1)*x)*y;}
static float arr(float x,float y,float d){float l=vn(x*.12f+9,y*.12f),m=vn(x*.45f+40,y*.45f);
 return .20f*vn(x*1.5f,y*1.5f)*expf(-d/(1.6f+2*m))+.95f*powf(vn(x*.62f+70,y*.62f),2.5f)*expf(-d/(2.f+9*l*l))*(.3f+l);}
#define W 704
#define H 1010
int main(int c,char**v){FILE*f=fopen(v[1],"rb");float*r=malloc(W*H*80),*q=calloc(W*H*5,4),*b=malloc(W*H*4),*t=malloc(W*H*4);if(!fread(r,4,W*H*20,f))return 1;
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){float*o=q+(j*W+i)*5,n=0;for(int k=0;k<4;k++){float*p=r+((j*2+k/2)*W*2+i*2+k%2)*5;if(p[4]>.5f){n++;for(int m=0;m<4;m++)o[m]+=p[m];}}if(n)for(int m=0;m<4;m++)o[m]/=n;o[4]=n/4;}
 // extender normales fuera del borde para que el filtrado no las ensucie
 for(int k=0;k<6;k++){float*z=malloc(W*H*20);memcpy(z,q,W*H*20);for(int j=1;j<H-1;j++)for(int i=1;i<W-1;i++){float*o=q+(j*W+i)*5;if(o[0]*o[0]+o[1]*o[1]+o[2]*o[2]>.01f)continue;float n=0,x=0,y=0,w=0;for(int a=-1;a<2;a++)for(int e=-1;e<2;e++){float*p=z+((j+a)*W+i+e)*5;if(p[0]*p[0]+p[1]*p[1]+p[2]*p[2]>.01f){n++;x+=p[0];y+=p[1];w+=p[2];}}if(n){o[0]=x/n;o[1]=y/n;o[2]=w/n;}}free(z);}
 {int*a=malloc(W*H*4);for(int j=0;j<H;j++){int e=-9999;for(int i=0;i<W;i++){if(q[(j*W+i)*5+4]<.5f)e=i;a[j*W+i]=e;}e=99999;for(int i=W-1;i>=0;i--){if(q[(j*W+i)*5+4]<.5f)e=i;if(abs(e-i)<abs(a[j*W+i]-i))a[j*W+i]=e;}}
 float u=W/120.f;for(int j=0;j<H;j++)for(int i=0;i<W;i++){float*o=q+(j*W+i)*5;if(o[4]<=0)continue;float m=1e12;int bx=0,by=0;for(int k=j-150<0?0:j-150;k<H&&k<j+150;k++){float x=a[k*W+i]-i,y=k-j,g=x*x+y*y;if(g<m){m=g;bx=a[k*W+i];by=k;}}
  float d=sqrtf(m)+.01f,gx=(i-bx)/d,gy=(j-by)/d,tx=-gy,ty=gx,x=bx/u,y=by/u,e=.12f;d/=u;if(d<.35f||d>28)continue;
  float s=(arr(x+tx*e,y+ty*e,d)-arr(x-tx*e,y-ty*e,d))/(2*e);if(s>.6f)s=.6f;if(s<-.6f)s=-.6f;s*=fminf(1,d/1.2f);
  float l=sqrtf(o[0]*o[0]+o[1]*o[1]+o[2]*o[2])+1e-6f;o[0]/=l;o[1]/=l;o[2]/=l;o[0]-=s*tx*.9f;o[1]-=s*ty*.9f;}}
 for(int i=0;i<W*H;i++)b[i]=q[i*5+3];
 for(int k=0;k<3;k++){int R=10;for(int j=0;j<H;j++)for(int i=0;i<W;i++){float s=0;for(int a=-R;a<=R;a++){int x=i+a;x=x<0?0:x>=W?W-1:x;s+=b[j*W+x];}t[j*W+i]=s/(2*R+1);}for(int j=0;j<H;j++)for(int i=0;i<W;i++){float s=0;for(int a=-R;a<=R;a++){int y=j+a;y=y<0?0:y>=H?H-1:y;s+=t[y*W+i];}b[j*W+i]=s/(2*R+1);}}
 unsigned char*O=malloc(W*H*4);for(int j=0;j<H;j++)for(int i=0;i<W;i++){float*o=q+(j*W+i)*5,l=sqrtf(o[0]*o[0]+o[1]*o[1]+o[2]*o[2])+1e-6f;float a=1-.16f*fmaxf(0,b[j*W+i]-o[3]);if(a<.25f)a=.25f;
  O[j*W*2+i]=127.5f+127.4f*o[0]/l;O[j*W*2+W+i]=127.5f+127.4f*o[1]/l;O[(j+H)*W*2+i]=255*o[4];O[(j+H)*W*2+W+i]=255*a;}
 fwrite(O,1,W*H*4,stdout);}
