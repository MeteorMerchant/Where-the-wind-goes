// gcc -O3 -march=native -ffast-math -fopenmp wall.c -lm -o wall ; ./wall W H out.rgba
// The storm front as seen from the road: a ray-marched shelf cloud. Azimuth -100..100 deg, elevation -2..52 deg. Units km. Straight alpha.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#define N 128
static float A[N][N][N],B[N][N][N];
static unsigned h3(int x,int y,int z,int s){unsigned h=x*374761393u+y*668265263u+z*2147483647u+s*1274126177u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static float R(int x,int y,int z,int s){return (h3(x,y,z,s)&0xffffff)/16777216.f;}
static float sm(float t){return t*t*t*(t*(t*6-15)+10);}
static float gr(int x,int y,int z,int p,float a,float b,float c){x=(x%p+p)%p;y=(y%p+p)%p;z=(z%p+p)%p;float u=R(x,y,z,1)*6.2832f,v=R(x,y,z,2)*2-1,q=sqrtf(1-v*v);return a*q*cosf(u)+b*q*sinf(u)+c*v;}
static float perlin(float x,float y,float z,int p){int i=floorf(x),j=floorf(y),k=floorf(z);float a=x-i,b=y-j,c=z-k,u=sm(a),v=sm(b),w=sm(c),o[2];for(int n=0;n<2;n++){float e=gr(i,j,k+n,p,a,b,c-n),f=gr(i+1,j,k+n,p,a-1,b,c-n),g=gr(i,j+1,k+n,p,a,b-1,c-n),h=gr(i+1,j+1,k+n,p,a-1,b-1,c-n);o[n]=(e+(f-e)*u)*(1-v)+(g+(h-g)*u)*v;}return o[0]+(o[1]-o[0])*w;}
static float worley(float x,float y,float z,int p){int i=floorf(x),j=floorf(y),k=floorf(z);float m=9;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){int X=((i+a)%p+p)%p,Y=((j+b)%p+p)%p,Z=((k+c)%p+p)%p;float dx=i+a+R(X,Y,Z,3)-x,dy=j+b+R(X,Y,Z,4)-y,dz=k+c+R(X,Y,Z,5)-z,d=dx*dx+dy*dy+dz*dz;if(d<m)m=d;}return sqrtf(m);}
static float S(float V[N][N][N],float x,float y,float z){x*=N;y*=N;z*=N;float fx=floorf(x),fy=floorf(y),fz=floorf(z);int i=(int)fx&(N-1),j=(int)fy&(N-1),k=(int)fz&(N-1),I=(i+1)&(N-1),J=(j+1)&(N-1),K=(k+1)&(N-1);x-=fx;y-=fy;z-=fz;
#define L(a,b,t) ((a)+((b)-(a))*(t))
 return L(L(L(V[i][j][k],V[I][j][k],x),L(V[i][J][k],V[I][J][k],x),y),L(L(V[i][j][K],V[I][j][K],x),L(V[i][J][K],V[I][J][K],x),y),z);}
static float ss(float a,float b,float x){x=(x-a)/(b-a);x=x<0?0:x>1?1:x;return x*x*(3-2*x);}
// signed "inside" depth in km, displaced by billows
static float dens(float x,float y,float z,int fine,float*rain){
 float zf=5.6f-.004f*x*x*(x*x<150?1:150/(x*x))+2.6f*S(A,x*.040f+.2f,.3f,.1f); float in=z-zf; *rain=0;
 if(in<-3.2f)return 0;
 float bil=S(B,x*.085f,y*.085f+.1f,z*.085f),b2=S(B,x*.23f+.3f,y*.23f,z*.23f);
 float top=7.4f+2.2f*S(A,x*.05f+.6f,z*.04f,.7f)-.0035f*x*x+1.6f*S(A,x*.11f+.1f,.5f,.2f);
 // the tower leans back as it climbs, the shelf reaches forward underneath
 float lean=.55f*(y-1.4f)-1.6f*ss(4.6f,7.5f,y)*1.2f, body=fminf(in-lean,fminf((y-1.05f)*1.6f,(top-y)*1.2f));
 float roll=.42f*S(A,x*.12f,.2f,z*.1f), sh=y-(1.00f+.012f*x+roll*.7f), lip=in+2.5f-1.0f*ss(0,1,sh*1.3f)*2.f+.5f*S(A,x*.10f+.3f,.8f,.4f)*2.f;
 float shelf=fminf(lip*.75f,.62f-fabsf(sh-.30f)*1.15f);
 float d=fmaxf(body,shelf);
 float w=fmaxf(0,1-fabsf(shelf-d)*3); // the shelf stays laminar: stretched strata instead of cauliflower
 float strat=S(A,x*.05f,y*1.15f+.05f*sinf(x*.8f),z*.06f)*.50f+S(A,x*.16f,y*2.1f,z*.2f)*.26f+(S(B,x*.30f,y*.55f,z*.30f)-.42f)*.45f*(1-w*.4f);
 float bump=(bil-.42f)*2.15f+(b2-.42f)*.85f; if(fine)bump+=(S(B,x*.62f,y*.62f,z*.62f+.2f)-.42f)*.36f+(S(B,x*1.7f,y*1.7f+.4f,z*1.7f)-.42f)*.13f;
 d+=bump*(1-w*.80f)+strat*w;
 if(y<1.2f&&in>-1.2f){float st=S(A,x*.55f,y*.035f,z*.35f),s2=S(A,x*.16f+.4f,.1f,z*.1f);*rain=ss(-1.2f,.6f,in)*ss(1.25f,.95f,y)*(.10f+1.5f*ss(-.12f,.35f,st)+1.0f*ss(-.1f,.3f,s2))*.42f;}
 float o=ss(.0f,.22f,d)*5.5f; return o;
}
int main(int c,char**v){int W=atoi(v[1]),H=atoi(v[2]);
#pragma omp parallel for
 for(int i=0;i<N;i++)for(int j=0;j<N;j++)for(int k=0;k<N;k++){float x=(float)i/N,y=(float)j/N,z=(float)k/N,f=0,a=.6f;for(int o=0,p=4;o<5;o++,p*=2,a*=.5f)f+=a*perlin(x*p,y*p,z*p,p);A[i][j][k]=f;
  float w=0;a=.62f;for(int o=0,p=5;o<3;o++,p*=2,a*=.42f)w+=a*(1-worley(x*p,y*p,z*p,p));B[i][j][k]=w*.86f+f*.22f;}
 unsigned char*O=malloc((size_t)W*H*4);float Lx=-.93f,Ly=.30f,Lz=-.16f,l=sqrtf(Lx*Lx+Ly*Ly+Lz*Lz);Lx/=l;Ly/=l;Lz/=l;
#pragma omp parallel for schedule(dynamic,4)
 for(int j=0;j<H;j++)for(int i=0;i<W;i++){float az=((i+.5f)/W*200-100)*.0174533f,el=(52-(j+.5f)/H*54)*.0174533f,dx=sinf(az)*cosf(el),dy=sinf(el),dz=cosf(az)*cosf(el);
  float T=1,r=0,g=0,b=0,t=1.2f+.05f*R(i,j,0,9),mu=dx*Lx+dy*Ly+dz*Lz,ph=.75f+.55f*powf(fmaxf(0,.5f+.5f*mu),4);
  while(t<34&&T>.012f){float y=dy*t;if(y>12||y<-1)break;float x=dx*t,z=dz*t,rn,s=dens(x,y,z,1,&rn),st=s>0?.030f+.0045f*t:.08f+.012f*t;
   if(s>0||rn>0){float q=0,rr;if(s>0){float e=.10f;for(int n=0;n<6;n++){q+=dens(x+Lx*e,y+Ly*e,z+Lz*e,n<3,&rr)*e*.75f;e*=1.75f;}}
    float a=1-expf(-(s+rn)*st),li=(expf(-q*1.1f)+.38f*expf(-q*.24f))*ph*(.35f+.65f*ss(.9f,5.f,y)),k=s/(s+rn+1e-5f);
    float hi=ss(.6f,7.f,y); // light: late sun; ambient: sky above, green-grey ground light below
    float cr=li*1.30f*k+(.030f+.105f*hi)*k+.070f*(1-k),cg=li*.98f*k+(.052f+.140f*hi)*k+.112f*(1-k),cb=li*.70f*k+(.085f+.215f*hi)*k+.135f*(1-k);
    float pw=1-expf(-(s)*.55f);cr*=.55f+.45f*pw;cg*=.55f+.45f*pw;cb*=.58f+.42f*pw;
    float hz=1-expf(-t*.012f);cr+=(.30f-cr)*hz;cg+=(.35f-cg)*hz;cb+=(.44f-cb)*hz;
    r+=T*a*cr;g+=T*a*cg;b+=T*a*cb;T*=1-a;}
   t+=st;}
  float al=1-T,ia=al>.001f?1/al:0,cc[3]={r*ia,g*ia,b*ia};unsigned char*p=O+4*((size_t)j*W+i);for(int n=0;n<3;n++){float q=cc[n];q=q*(1+q*.12f)/(q+.62f)*1.05f;q=powf(q<0?0:q>1?1:q,.66f);p[n]=q*255+.5f;}p[3]=al*255+.5f;}
 FILE*f=fopen(v[3],"wb");fwrite(O,4,(size_t)W*H,f);fclose(f);}
