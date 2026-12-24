// gcc -O3 -march=native -ffast-math -fopenmp sky.c -lm -o /tmp/sky && /tmp/sky <out> <width> : ray-marched evening sky. Equirectangular, azimuth -180..180 (0 = -Z, + = right), elevation -4..56.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
typedef float f;typedef struct{f x,y,z;}V;
static f cl(f x,f a,f b){return x<a?a:x>b?b:x;}static f ss(f a,f b,f x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}static f mx(f a,f b,f t){return a+(b-a)*t;}
#define M 128
static f *T;static unsigned hs(int x,int y,int z,int s){unsigned h=x*374761393u+y*668265263u+z*2147483647u+s*1274126177u;h=(h^(h>>13))*1274126177u;h^=h>>15;h*=2246822519u;return h^(h>>16);}
static f r1(int x,int y,int z,int s){return (hs(x,y,z,s)&0xffffff)/16777215.f;}
static f pv(f x,f y,f z,int p,int s){int i=floorf(x),j=floorf(y),k=floorf(z);f a=x-i,b=y-j,c=z-k;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);
#define W(q) (((q)%p+p)%p)
#define H(d,e,g) r1(W(i+d),W(j+e),W(k+g),s)
 return mx(mx(mx(H(0,0,0),H(1,0,0),a),mx(H(0,1,0),H(1,1,0),a),b),mx(mx(H(0,0,1),H(1,0,1),a),mx(H(0,1,1),H(1,1,1),a),b),c);}
static f wo(f x,f y,f z,int p,int s){int i=floorf(x),j=floorf(y),k=floorf(z);f m=9;for(int a=-1;a<2;a++)for(int b=-1;b<2;b++)for(int c=-1;c<2;c++){int X=i+a,Y=j+b,Z=k+c;f u=X+r1(W(X),W(Y),W(Z),s)-x,v=Y+r1(W(X),W(Y),W(Z),s+1)-y,w=Z+r1(W(X),W(Y),W(Z),s+2)-z,q=u*u+v*v+w*w;if(q<m)m=q;}return 1-cl(sqrtf(m),0,1);}
static f tx(f x,f y,f z){x=(x-floorf(x))*M;y=(y-floorf(y))*M;z=(z-floorf(z))*M;int i=x,j=y,k=z;f a=x-i,b=y-j,c=z-k;i&=127;j&=127;k&=127;int I=(i+1)&127,J=(j+1)&127,K=(k+1)&127;
#define A(p,q,r) T[((r)*M+(q))*M+(p)]
 return mx(mx(mx(A(i,j,k),A(I,j,k),a),mx(A(i,J,k),A(I,J,k),a),b),mx(mx(A(i,j,K),A(I,j,K),a),mx(A(i,J,K),A(I,J,K),a),b),c);}
static const V SUN={-.4311f,.1822f,-.8838f};
static f billow(f x,f y,f z,int fine){f v=tx(x,y,z)*.60f+tx(x*2.7f+.3f,y*2.7f,z*2.7f)*.26f;if(fine)v+=tx(x*7.1f,y*7.1f+.7f,z*7.1f)*.10f+tx(x*17.f,y*17.f,z*17.f+.2f)*.04f;else v+=.07f;return v;}
static f vn2(f x,f z,int s){return pv(x,z,.5f,64,s);}
// kilometres. The storm: a row of towers under one anvil, base 1.1, tops to 10
static const f TW[9][4]={{-0.3f,-19.f,2.7f,7.6f},{3.7f,-20.f,3.6f,10.2f},{8.5f,-19.f,4.f,11.4f},{13.5f,-16.f,4.2f,10.6f},{17.5f,-10.f,4.4f,9.6f},{-3.3f,-22.f,1.9f,4.6f},{1.9f,-15.5f,2.0f,4.9f},{6.5f,-13.8f,2.6f,6.2f},{-6.7f,-24.f,1.5f,3.1f}};
static f dens(V p,int fine){if(p.y<.95f||p.y>12.4f)return 0;f d=0;
 f shape=-1;for(int i=0;i<9;i++){f h=(p.y-1.0f)/(TW[i][3]-1.f);if(h>1.15f)continue;f wob=.75f+.45f*sinf(h*7+i*1.7f)*.35f,r=TW[i][2]*(1.02f-.42f*h*h)*wob+.4f,q=hypotf(p.x-TW[i][0]-h*1.1f,p.z-TW[i][1]);f s=1-q/r;s=fminf(s,(1.08f-h)*2.4f);if(s>shape)shape=s;}
 {f q=hypotf(p.x-10.f,(p.z+18)*1.15f),a=1-q/14.5f,v=1-fabsf(p.y-10.7f)/(.55f+.9f*cl(a,0,1));f s=fminf(a*2.2f,v);if(s>shape)shape=s;} // anvil
 if(shape>-.55f){f b=billow(p.x*.085f,p.y*.085f,p.z*.085f,fine);d=cl((shape*.62f+(b-.50f)*1.75f)*3.2f,0,1)*ss(1.0f,1.35f,p.y+.25f*b);}
 // fair-weather heaps elsewhere
 if(p.y<3.1f){f far=hypotf(p.x,p.z);f c=ss(9,14,far)*.72f*ss(.60f,.80f,vn2(p.x*.21f+3,p.z*.21f+9,77)*.62f+vn2(p.x*.55f,p.z*.55f,79)*.38f)*(1-ss(-9.f,-4.f,p.x));if(c>0){f h=(p.y-1.45f)/(.35f+1.2f*c);if(h>0&&h<1){f b=billow(p.x*.20f,p.y*.26f,p.z*.20f,fine);f e=cl((c*(1-h*h)*.9f+(b-.60f)*2.1f)*3.f,0,1)*ss(0,.10f,h);if(e>d)d=e;}}}
 return d;}
static f hgp(f c,f g){return (1-g*g)/(12.566f*powf(1+g*g-2*g*c,1.5f));}
static void air(f el,f mu,f*o){f e=cl(el,0,1);f h=expf(-e*6.5f),z=powf(e,.45f);f a[3]={.60f,.40f,.31f},b[3]={.070f,.165f,.36f};for(int i=0;i<3;i++)o[i]=mx(b[i],a[i],h*(.60f+.32f*cl(mu,0,1)))*(1-.25f*z);f g=powf(cl(mu,0,1),13)*(.25f+.75f*h);o[0]+=1.35f*g;o[1]+=.72f*g;o[2]+=.26f*g;f k=powf(cl(mu,0,1),60);o[0]+=2.2f*k;o[1]+=1.35f*k;o[2]+=.6f*k;}
static f ridge(f az,int l){f v=0,a=.5,q=az*(3.f+l*1.2f)+l*17;for(int i=0;i<7;i++){f r=1-fabsf(2*vn2(q+31,l*3.7f+i*5.3f,90+l)-1);v+=a*r*r;a*=.52f;q=q*2.03f+1.7f;}return v;}
int main(int c,char**v){int w=c>2?atoi(v[2]):1536,h=w/6;T=malloc(M*M*M*4);
 #pragma omp parallel for
 for(int k=0;k<M;k++)for(int j=0;j<M;j++)for(int i=0;i<M;i++){f x=i/(f)M,y=j/(f)M,z=k/(f)M,pf=pv(x*4,y*4,z*4,4,1)*.55f+pv(x*8,y*8,z*8,8,2)*.28f+pv(x*16,y*16,z*16,16,3)*.17f,wf=wo(x*4,y*4,z*4,4,11)*.60f+wo(x*8,y*8,z*8,8,14)*.27f+wo(x*16,y*16,z*16,16,17)*.13f;T[(k*M+j)*M+i]=cl(.30f*pf+.85f*wf,0,1);}
 f*I=malloc(w*h*3*4);f SC[3]={9.6f,4.9f,2.05f};
 #pragma omp parallel for schedule(dynamic,2)
 for(int j=0;j<h;j++)for(int i=0;i<w;i++){f az=((i+.5f)/w*2-1)*3.14159265f,ed=56-(j+.5f)/h*60,el=ed*.01745329f;V d={sinf(az)*cosf(el),sinf(el),-cosf(az)*cosf(el)};f mu=d.x*SUN.x+d.y*SUN.y+d.z*SUN.z,sk[3];air(d.y,mu,sk);
  {f t=9.5f/fmaxf(d.y+.05f,.05f),x=d.x*t,z=d.z*t;f u=x*.030f+z*.012f,q=z*.085f-x*.03f;f n=pv(u*2+20,q*2+20,1.5f,64,41)*.5f+pv(u*5+20,q*4+20,2.5f,64,42)*.28f+pv(u*13+20,q*8+20,3.5f,64,43)*.22f;f a=ss(.50f,.82f,n)*ss(.02f,.14f,d.y)*.55f;f lit=.9f+2.2f*powf(cl(mu,0,1),4);sk[0]=mx(sk[0],.98f*lit,a);sk[1]=mx(sk[1],.70f*lit,a);sk[2]=mx(sk[2],.60f*lit,a);} // high streaks
  f tr=1,L[3]={0,0,0},dist=0,wt=0;if(d.y>.008f){f t0=fmaxf(.9f/d.y,4.f),t1=fminf(12.4f/d.y,58.f);int st=t1-t0>25?340:180;f dt=(t1-t0)/st;if(t1>t0){f jt=(hs(i,j,3,9)&1023)/1023.f,t=t0+dt*jt;for(int k=0;k<st&&tr>.012f;k++,t+=dt){V p={d.x*t,d.y*t,d.z*t};f q=dens(p,1);if(q<=.004f)continue;
     f od=0,s=.10f;V r=p;for(int m=0;m<9;m++){r.x+=SUN.x*s;r.y+=SUN.y*s;r.z+=SUN.z*s;od+=dens(r,m<3)*s;s*=1.62f;}
     f uo=0;for(int m=0;m<4;m++){V u={p.x,p.y+.35f+m*1.1f,p.z};uo+=dens(u,0);}f am=.30f+.70f*expf(-uo*.55f);
     f be=expf(-od*2.7f)*.78f+expf(-od*.62f)*.24f,pw=1-expf(-q*4.5f),ph=hgp(mu,.62f)*.72f+hgp(mu,-.15f)*.34f+.035f,up=cl((p.y-1)/9,0,1);f ab=1-expf(-q*dt*5.2f);
     for(int e=0;e<3;e++){static const f AL[3]={.052f,.088f,.165f},AH[3]={.16f,.235f,.42f},GR[3]={.030f,.028f,.034f};f s0=SC[e]*be*ph*3.7f*(.30f+.70f*pw)+mx(AL[e],AH[e],up)*(.62f+.38f*q)*am+GR[e]*(1-up);L[e]+=tr*ab*s0;}
     dist+=t*tr*ab;wt+=tr*ab;tr*=1-ab;}}}
  // rain shafts under the storm
  if(d.y<.16f&&d.y>-.07f){f sx=0;for(int l=0;l<4;l++){f R=14.5f+l*2.6f,x=d.x*R,y=d.y*R,z=d.z*R;f m=ss(-1.f,3.5f,x)*(1-ss(15,22,x))*ss(.36f,.62f,vn2(x*.42f+y*.33f+l*7,l+.5f,61)*.7f+vn2(x*1.9f+y*1.1f,l+.5f,62)*.3f)*(1-ss(1.0f,1.7f,y));sx+=m*.55f;}sx=1-expf(-sx*1.25f);f g=.8f+1.5f*powf(cl(mu,0,1),3);sk[0]=mx(sk[0],.15f*g,sx);sk[1]=mx(sk[1],.165f*g,sx);sk[2]=mx(sk[2],.22f*g,sx);}
  f o[3];if(wt>0){f fg=1-expf(-dist/wt/34.f),hz[3];air(fmaxf(d.y,.02f),mu,hz);for(int e=0;e<3;e++){static const f CO[3]={.17f,.235f,.40f};L[e]=mx(L[e],mx(CO[e],hz[e],powf(cl(mu,0,1),14))*(1-tr),fg*.55f);};}
  for(int e=0;e<3;e++)o[e]=sk[e]*tr+L[e];
  static const f HT[4]={4.4f,3.4f,2.5f,1.7f},DM[4]={.80f,.66f,.50f,.36f};for(int l=0;l<4;l++){f e0=ridge(az,l)*HT[l]-.5f+.4f*sinf(az*2+l);f a=ss(-.045f,.045f,e0-ed);if(a>0){f hz[3];air(.03f,mu,hz);static const f RK[3]={.115f,.125f,.185f};f low=ss(2.2f,-1.f,ed);for(int e=0;e<3;e++)o[e]=mx(o[e],mx(RK[e],hz[e]*.92f,cl(DM[l]+low*.25f,0,.95f)),a);}}
  for(int e=0;e<3;e++)I[(j*w+i)*3+e]=o[e];}
 FILE*o=fopen(v[1],"wb");fwrite(I,4,w*h*3,o);fclose(o);return 0;}
