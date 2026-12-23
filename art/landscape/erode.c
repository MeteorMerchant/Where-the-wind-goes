/* Droplet erosion on a heightfield. gcc -O3 -shared -fPIC -o erode.so erode.c -lm */
#include <math.h>
#include <stdlib.h>
static unsigned s; static float rnd(void){ s=s*1664525u+1013904223u; return s/4294967296.0f; }
void erode(float *h,const float *mask,int W,int H,int n,unsigned seed){
  s=seed; const float inertia=.06f,cap=5.f,minslope=.01f,dep=.28f,ero=.32f,evap=.018f,g=4.f;
  for(int k=0;k<n;k++){
    float x=1+rnd()*(W-3),y=1+rnd()*(H-3),dx=0,dy=0,v=1,w=1,sed=0;
    for(int t=0;t<70;t++){
      int i=(int)x,j=(int)y; float u=x-i,q=y-j; int p=j*W+i;
      float a=h[p],b=h[p+1],c=h[p+W],d=h[p+W+1],gx=(b-a)*(1-q)+(d-c)*q,gy=(c-a)*(1-u)+(d-b)*u,h0=a*(1-u)*(1-q)+b*u*(1-q)+c*(1-u)*q+d*u*q;
      dx=dx*inertia-gx*(1-inertia);dy=dy*inertia-gy*(1-inertia);float l=sqrtf(dx*dx+dy*dy);if(l<1e-6f)break;dx/=l;dy/=l;x+=dx;y+=dy;
      if(x<2||y<2||x>=W-3||y>=H-3)break; int i2=(int)x,j2=(int)y; float u2=x-i2,q2=y-j2; int p2=j2*W+i2;
      float h1=h[p2]*(1-u2)*(1-q2)+h[p2+1]*u2*(1-q2)+h[p2+W]*(1-u2)*q2+h[p2+W+1]*u2*q2,dh=h1-h0,C=fmaxf(-dh,minslope)*v*w*cap;
      if(sed>C||dh>0){ float m=dh>0?fminf(dh,sed):(sed-C)*dep; sed-=m; m*=mask[p]; h[p]+=m*(1-u)*(1-q);h[p+1]+=m*u*(1-q);h[p+W]+=m*(1-u)*q;h[p+W+1]+=m*u*q; }
      else { float m=fminf((C-sed)*ero,-dh)*mask[p]; sed+=m; for(int b2=-1;b2<=2;b2++)for(int a2=-1;a2<=2;a2++){ float r2=(a2-u)*(a2-u)+(b2-q)*(b2-q),wt=fmaxf(0,1-r2/4.f)*.24f; h[p+b2*W+a2]-=m*wt; } }
      v=sqrtf(fmaxf(0,v*v-dh*g)); w*=1-evap;
    }
  }
}
