// gcc -O3 -march=native -ffast-math -fopenmp kuwahara.c -lm -o /tmp/kuw && /tmp/kuw in.f w h radius wrap out.f : painterly smoothing. Each pixel takes the mean of its calmest neighbouring sector, so tones gather into brush-like patches with firm edges.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
int main(int c,char**v){int w=atoi(v[2]),h=atoi(v[3]),R=atoi(v[4]),wr=atoi(v[5]);float*A=malloc(w*(size_t)h*12),*L=malloc(w*(size_t)h*12),*B=malloc(w*(size_t)h*12);FILE*f=fopen(v[1],"rb");if(fread(A,12,w*(size_t)h,f)<1)return 1;fclose(f);
 for(size_t i=0;i<w*(size_t)h*3;i++)L[i]=sqrtf(A[i]); int n=0,ox[900],oy[900],se[900];float wt[900];for(int y=-R;y<=R;y++)for(int x=-R;x<=R;x++){float r=hypotf(x,y);if(r>R+.3f)continue;ox[n]=x;oy[n]=y;wt[n]=expf(-r*r/(R*R*.7f));se[n]=r<.5?-1:((int)floorf((atan2f(y,x)+3.14159265f)/(6.2831853f/8)))&7;n++;}
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<h;y++)for(int x=0;x<w;x++){float m[8][3]={{0}},s[8]={0},W[8]={0};for(int k=0;k<n;k++){int X=x+ox[k],Y=y+oy[k];if(wr)X=(X+w)%w;else X=X<0?0:X>=w?w-1:X;Y=Y<0?0:Y>=h?h-1:Y;float*p=L+((size_t)Y*w+X)*3,g=p[0]*.3f+p[1]*.59f+p[2]*.11f;for(int e=se[k]<0?0:se[k];e<=(se[k]<0?7:se[k]);e++){for(int q=0;q<3;q++)m[e][q]+=wt[k]*p[q];s[e]+=wt[k]*g*g;W[e]+=wt[k];}}
  float o[3]={0},T=0;for(int e=0;e<8;e++){for(int q=0;q<3;q++)m[e][q]/=W[e];float g=m[e][0]*.3f+m[e][1]*.59f+m[e][2]*.11f,va=fabsf(s[e]/W[e]-g*g),a=1/(1e-7f+powf(va*2500,4));T+=a;for(int q=0;q<3;q++)o[q]+=a*m[e][q];}
  float*d=B+((size_t)y*w+x)*3;for(int q=0;q<3;q++){float z=o[q]/T;d[q]=z*z;}}
 f=fopen(v[6],"wb");fwrite(B,12,w*(size_t)h,f);fclose(f);return 0;}
