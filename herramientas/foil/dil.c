// Dilata una mascara de 8 bits con un circulo: redondea las esquinas convexas. dil in out W H R
#include <stdio.h>
#include <stdlib.h>
int main(int c,char**v){int W=atoi(v[3]),H=atoi(v[4]),R=atoi(v[5]);unsigned char*m=malloc(W*H),*o=calloc(W*H,1);FILE*f=fopen(v[1],"rb");if(!fread(m,1,W*H,f))return 1;fclose(f);
int*a=malloc(W*H*4);for(int j=0;j<H;j++){int d=9999;for(int i=0;i<W;i++){d=m[j*W+i]>127?0:d+1;a[j*W+i]=d;}d=9999;for(int i=W-1;i>=0;i--){d=m[j*W+i]>127?0:d+1;if(d<a[j*W+i])a[j*W+i]=d;}}
for(int j=0;j<H;j++)for(int i=0;i<W;i++)for(int k=-R;k<=R;k++){int y=j+k;if(y<0||y>=H)continue;int d=a[y*W+i];if(d<=R&&d*d+k*k<=R*R){o[j*W+i]=255;break;}}
f=fopen(v[2],"wb");fwrite(o,1,W*H,f);return 0;}
