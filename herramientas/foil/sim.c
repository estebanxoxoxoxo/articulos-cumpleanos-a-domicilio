// Lamina inextensible con presion: mitad delantera de un globo de foil. sim mask.f32 W H esc h pasos out.f32 TW TH
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{float x,y,z;}V;
static float*S;static int W,H;static float E;
static float sdf(float x,float y){x*=E;y*=E;if(x<0)x=0;if(y<0)y=0;if(x>W-1.01f)x=W-1.01f;if(y>H-1.01f)y=H-1.01f;int i=x,j=y;float a=x-i,b=y-j;
 return ((S[j*W+i]*(1-a)+S[j*W+i+1]*a)*(1-b)+(S[(j+1)*W+i]*(1-a)+S[(j+1)*W+i+1]*a)*b)/E;}
static float rnd(){return rand()/(float)RAND_MAX;}
static float*edt(unsigned char*M,int in){float*a=malloc(W*H*4),*b=malloc(W*H*4);
 for(int j=0;j<H;j++){float d=1e6;for(int i=0;i<W;i++){d=((M[j*W+i]>127)==in)?d+1:0;a[j*W+i]=d;}d=1e6;for(int i=W-1;i>=0;i--){d=((M[j*W+i]>127)==in)?d+1:0;if(d<a[j*W+i])a[j*W+i]=d;}}
 for(int i=0;i<W;i++)for(int j=0;j<H;j++){float m=1e12;for(int k=0;k<H;k++){float g=a[k*W+i];g=g*g+(float)(k-j)*(k-j);if(g<m)m=g;}b[j*W+i]=m;}
 free(a);return b;}
int main(int c,char**v){
 W=atoi(v[2]);H=atoi(v[3]);E=atof(v[4]);float h=atof(v[5]);int N=atoi(v[6]);int TW=atoi(v[8]),TH=atoi(v[9]);
 float kb=c>10?atof(v[10]):.05f, pr=c>11?atof(v[11]):.004f;
 S=malloc(W*H*4);unsigned char*M=malloc(W*H);FILE*f=fopen(v[1],"rb");if(fread(M,1,W*H,f)<1)return 1;fclose(f);
 {float*A=edt(M,1),*B=edt(M,0);for(int i=0;i<W*H;i++)S[i]=sqrtf(A[i])-sqrtf(B[i]);
  for(int k=0;k<3;k++)for(int x=0;x<2;x++){int st=x?W:1;for(int j=3;j<H-3;j++)for(int i=3;i<W-3;i++){int o=j*W+i;float s=0;for(int a=-2;a<=2;a++)s+=S[o+a*st];A[o]=s/5;}for(int j=3;j<H-3;j++)for(int i=3;i<W-3;i++)S[j*W+i]=A[j*W+i];}}
 float X=W/E,Y=H/E;float hy=h*.8660254f;int nx=X/h+2,ny=Y/hy+2;
 int*id=malloc(nx*ny*4);V*p=malloc(nx*ny*sizeof(V));char*fx=malloc(nx*ny);int n=0;
 for(int j=0;j<ny;j++)for(int i=0;i<nx;i++){float x=i*h+(j&1)*h*.5f,y=j*hy;float d=sdf(x,y);id[j*nx+i]=-1;
  if(d<-h*.45f)continue; // fuera
  int b=0;if(d<h*.5f){for(int k=0;k<4;k++){float e=.3f,gx=(sdf(x+e,y)-sdf(x-e,y))/(2*e),gy=(sdf(x,y+e)-sdf(x,y-e))/(2*e),g=gx*gx+gy*gy+1e-6;float q=sdf(x,y);x-=gx*q/g;y-=gy*q/g;}b=1;}
  p[n].x=x;p[n].y=y;p[n].z=b?0:.02f*rnd();fx[n]=b;id[j*nx+i]=n++;}
 #define ID(i,j) ((i)<0||(j)<0||(i)>=nx||(j)>=ny?-1:id[(j)*nx+(i)])
 int*T=malloc(n*2*3*4+99),nt=0;int*Ed=malloc(n*6*8+99),ne=0,ns;
 for(int j=0;j<ny;j++)for(int i=0;i<nx;i++){int a=ID(i,j);if(a<0)continue;int o=j&1;
  int r=ID(i+1,j),dl=ID(i-1+o,j+1),dr=ID(i+o,j+1);
  if(r>=0&&dr>=0){T[nt*3]=a;T[nt*3+1]=r;T[nt*3+2]=dr;nt++;}
  if(dl>=0&&dr>=0){T[nt*3]=a;T[nt*3+1]=dr;T[nt*3+2]=dl;nt++;}
  int q[3]={r,dl,dr};for(int k=0;k<3;k++)if(q[k]>=0){Ed[ne*2]=a;Ed[ne*2+1]=q[k];ne++;}}
 ns=ne;
 for(int j=0;j<ny;j++)for(int i=0;i<nx;i++){int a=ID(i,j);if(a<0)continue;int q[3]={ID(i+2,j),ID(i+1,j+2),ID(i-1,j+2)};int m[3]={ID(i+1,j),ID(i+(j&1),j+1),ID(i-1+(j&1),j+1)};
  for(int k=0;k<3;k++)if(q[k]>=0&&m[k]>=0){Ed[ne*2]=a;Ed[ne*2+1]=q[k];ne++;}}
 for(int s=0;s<2;s++){int a=s?ns:0,b=s?ne:ns;for(int i=b-1;i>a;i--){int j=a+(int)(rnd()*(i-a));int t=Ed[i*2],u=Ed[i*2+1];Ed[i*2]=Ed[j*2];Ed[i*2+1]=Ed[j*2+1];Ed[j*2]=t;Ed[j*2+1]=u;}}
 float*L=malloc(ne*4);for(int e=0;e<ne;e++){V a=p[Ed[e*2]],b=p[Ed[e*2+1]];L[e]=hypotf(a.x-b.x,a.y-b.y);}
 float SH=c>12?atof(v[12]):5.5f,HK=c>13?atof(v[13]):.0035f;V*G=malloc(n*sizeof(V));for(int i=0;i<n;i++)if(fx[i]){float e=1.2f,gx=(sdf(p[i].x+e,p[i].y)-sdf(p[i].x-e,p[i].y))/(2*e),gy=(sdf(p[i].x,p[i].y+e)-sdf(p[i].x,p[i].y-e))/(2*e);G[i].x=p[i].x+gx*SH;G[i].y=p[i].y+gy*SH;}
 V*q=malloc(n*sizeof(V)),*F=malloc(n*sizeof(V));memcpy(q,p,n*sizeof(V));
 for(int s=0;s<N;s++){float P=pr*fminf(1,s/(N*.35f)),damp=s>N*.8?.93f:.985f;
  memset(F,0,n*sizeof(V));
  for(int t=0;t<nt;t++){V a=p[T[t*3]],b=p[T[t*3+1]],d=p[T[t*3+2]];float ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z,wx=d.x-a.x,wy=d.y-a.y,wz=d.z-a.z;
   float Nx=uy*wz-uz*wy,Ny=uz*wx-ux*wz,Nz=ux*wy-uy*wx;for(int k=0;k<3;k++){V*g=F+T[t*3+k];g->x+=Nx;g->y+=Ny;g->z+=Nz;}}
  float ih=P/(h*h);
  for(int i=0;i<n;i++){V o=p[i];p[i].x+=(p[i].x-q[i].x)*damp+F[i].x*ih;p[i].y+=(p[i].y-q[i].y)*damp+F[i].y*ih;p[i].z+=(p[i].z-q[i].z)*damp+F[i].z*ih;q[i]=o;if(fx[i]){p[i].x+=(G[i].x-p[i].x)*HK;p[i].y+=(G[i].y-p[i].y)*HK;}if(fx[i]||p[i].z<0)p[i].z=0;}
  for(int e=0;e<ne;e++){V*a=p+Ed[e*2],*b=p+Ed[e*2+1];float x=b->x-a->x,y=b->y-a->y,z=b->z-a->z,l=sqrtf(x*x+y*y+z*z)+1e-9f,k;
   if(e>=ns){if(l>=L[e])continue;k=kb;}else k=l>L[e]?1.f:.55f;
   k*=.5f*(l-L[e])/l;x*=k;y*=k;z*=k;a->x+=x;a->y+=y;a->z+=z;b->x-=x;b->y-=y;b->z-=z;}
  for(int i=0;i<n;i++)if(fx[i]||p[i].z<0)p[i].z=0;}
 // normales y raster: nx ny nz z cobertura
 memset(F,0,n*sizeof(V));float zm=0;
 for(int t=0;t<nt;t++){V a=p[T[t*3]],b=p[T[t*3+1]],d=p[T[t*3+2]];float ux=b.x-a.x,uy=b.y-a.y,uz=b.z-a.z,wx=d.x-a.x,wy=d.y-a.y,wz=d.z-a.z;
   float Nx=uy*wz-uz*wy,Ny=uz*wx-ux*wz,Nz=ux*wy-uy*wx;for(int k=0;k<3;k++){V*g=F+T[t*3+k];g->x+=Nx;g->y+=Ny;g->z+=Nz;}}
 for(int i=0;i<n;i++){float l=sqrtf(F[i].x*F[i].x+F[i].y*F[i].y+F[i].z*F[i].z)+1e-9f;F[i].x/=l;F[i].y/=l;F[i].z/=l;if(p[i].z>zm)zm=p[i].z;}
 float*O=calloc(TW*TH*5,4);float sx=TW/X,sy=TH/Y;
 for(int t=0;t<nt;t++){int I[3]={T[t*3],T[t*3+1],T[t*3+2]};float x[3],y[3];for(int k=0;k<3;k++){x[k]=p[I[k]].x*sx;y[k]=p[I[k]].y*sy;}
  float D=(x[1]-x[0])*(y[2]-y[0])-(x[2]-x[0])*(y[1]-y[0]);if(fabsf(D)<1e-9)continue;
  int x0=fmaxf(0,floorf(fminf(x[0],fminf(x[1],x[2])))),x1=fminf(TW-1,ceilf(fmaxf(x[0],fmaxf(x[1],x[2])))),y0=fmaxf(0,floorf(fminf(y[0],fminf(y[1],y[2])))),y1=fminf(TH-1,ceilf(fmaxf(y[0],fmaxf(y[1],y[2]))));
  for(int j=y0;j<=y1;j++)for(int i=x0;i<=x1;i++){float a=((x[1]-i)*(y[2]-j)-(x[2]-i)*(y[1]-j))/D,b=((x[2]-i)*(y[0]-j)-(x[0]-i)*(y[2]-j))/D,g=1-a-b;if(a<-.001||b<-.001||g<-.001)continue;
   float z=a*p[I[0]].z+b*p[I[1]].z+g*p[I[2]].z;float*o=O+(j*TW+i)*5;if(o[4]&&o[3]>z)continue;
   o[0]=a*F[I[0]].x+b*F[I[1]].x+g*F[I[2]].x;o[1]=a*F[I[0]].y+b*F[I[1]].y+g*F[I[2]].y;o[2]=a*F[I[0]].z+b*F[I[1]].z+g*F[I[2]].z;o[3]=z;o[4]=1;}}
 f=fopen(v[7],"wb");fwrite(O,4,TW*TH*5,f);fclose(f);fprintf(stderr,"n=%d e=%d zmax=%.1f\n",n,ns,zm);return 0;}
