// gcc -O3 -march=native -ffast-math relief.c -lm -o /tmp/relief && /tmp/relief out_dir
// Invented country for the road atlas: drowned valleys, ridges carved by stream-power erosion. Writes height, water distance and drainage as float32.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef float f;
#define W 1200
#define H 750
#define N (W*H)
static f cl(f x,f a,f b){return x<a?a:x>b?b:x;}static f ss(f a,f b,f x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
static unsigned hs(int x,int y,int s){unsigned h=x*374761393u+y*668265263u+s*2147483647u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static f vn(f x,f y,int s){int i=floorf(x),j=floorf(y);f a=x-i,b=y-j;a=a*a*a*(a*(a*6-15)+10);b=b*b*b*(b*(b*6-15)+10);
#define Q(p,q) ((hs(p,q,s)&0xffff)/65535.f)
 f u=Q(i,j)+(Q(i+1,j)-Q(i,j))*a,v=Q(i,j+1)+(Q(i+1,j+1)-Q(i,j+1))*a;return u+(v-u)*b;}
static f fb(f x,f y,int o,int s){f v=0,a=.5,n=0;for(int i=0;i<o;i++){v+=a*vn(x,y,s+i);n+=a;a*=.5;f t=x*1.62f-y*1.18f;y=x*1.18f+y*1.62f;x=t+7;}return v/n;}
// drowned valleys: x,y,half width; -1 starts a new arm (units: cells)
static f A[][3]={{1240,470,50},{1080,500,34},{930,486,30},{800,548,32},{690,560,20},{560,566,17},{450,630,26},{330,690,34},{250,790,46},{-1},{800,548,26},{745,470,15},{715,412,7},{-1},{1240,95,52},{1080,150,36},{960,190,26},{890,262,17},{868,330,8},{-1},{-40,250,60},{90,225,36},{210,170,25},{275,85,24},{310,-40,34},{-1},{210,170,20},{300,205,13},{352,262,6},{-1},{930,486,16},{960,590,18},{1050,670,24},{1100,790,30},{-1},{-40,600,30},{70,570,16},{130,520,6},{-1},{560,566,16},{640,640,15},{650,720,18},{620,800,26},{-1},{275,85,20},{360,60,20},{440,95,12},{500,80,5},{-1},{1050,670,18},{960,700,12},{880,680,5}};
// islands: x,y,radius
static f I[][3]={{118,222,19},{285,24,15},{395,672,17},{862,520,13},{1010,495,15},{985,178,12},{610,585,9},{300,712,14},{40,268,12},{1075,150,15},{735,556,8}};
static f water(f x,f y){f wx=x+62*(fb(x/90,y/90,5,3)-.5f)*2,wy=y+62*(fb(x/90+30,y/90,5,9)-.5f)*2,b=1e9;int n=sizeof A/sizeof*A;for(int i=0;i+1<n;i++){if((A[i][0]==-1&&!A[i][2])||(A[i+1][0]==-1&&!A[i+1][2]))continue;f ax=A[i+1][0]-A[i][0],ay=A[i+1][1]-A[i][1],t=cl(((wx-A[i][0])*ax+(wy-A[i][1])*ay)/(ax*ax+ay*ay),0,1),dx=wx-A[i][0]-ax*t,dy=wy-A[i][1]-ay*t,d=sqrtf(dx*dx+dy*dy)-(A[i][2]+(A[i+1][2]-A[i][2])*t);if(d<b)b=d;}for(int i=0;i<(int)(sizeof I/sizeof*I);i++){f dx=wx-I[i][0],dy=(wy-I[i][1])*1.35f,d=I[i][2]-sqrtf(dx*dx+dy*dy);if(d>b)b=d;}return b+11*(fb(x/28,y/28,4,21)-.5f);}
static f h[N],wd[N],up[N],ar[N];static int rc[N],od[N],q[N*2];static char in[N];
typedef struct{f k;int i;}E;static E hp[N*2];static int hn;
static void push(f k,int i){int c=hn++;while(c&&hp[(c-1)/2].k>k){hp[c]=hp[(c-1)/2];c=(c-1)/2;}hp[c]=(E){k,i};}
static E pop(){E r=hp[0],l=hp[--hn];int c=0;for(;;){int d=2*c+1;if(d>=hn)break;if(d+1<hn&&hp[d+1].k<hp[d].k)d++;if(hp[d].k>=l.k)break;hp[c]=hp[d];c=d;}hp[c]=l;return r;}
static const int DX[8]={1,1,0,-1,-1,-1,0,1},DY[8]={0,1,1,1,0,-1,-1,-1};
int main(int c,char**v){const char*o=v[1];
 for(int y=0;y<H;y++)for(int x=0;x<W;x++){int i=y*W+x;f d=wd[i]=water(x,y);f m=fb(x/210.,y/210.,4,40),r=1-fabsf(2*fb(x/170.+4,y/170.,3,60)-1);
  // the western plain and the grass slope stay gentle; ranges stand in the north and south-east
  f plain=expf(-(powf((x-190)/170.,2)+powf((y-430)/120.,2)))*.8f+expf(-(powf((x-430)/110.,2)+powf((y-385)/60.,2)))*.55f+expf(-(powf((x-610)/70.,2)+powf((y-350)/50.,2)))*.4f;
  up[i]=ss(-8,70,d)*(.25f+1.5f*ss(.32f,.72f,m)*r)*(1-cl(plain,0,.88f))+.04f;h[i]=d<0?0:up[i]*.6f+.25f*fb(x/24.,y/24.,4,80);}
 for(int it=0;it<130;it++){ // implicit stream power (Braun & Willett) over priority-flood drainage
  hn=0;int n=0;memset(in,0,N);for(int i=0;i<N;i++){int x=i%W,y=i/W;if(wd[i]<=0){if(wd[i]<=0)h[i]=0;push(h[i],i);in[i]=1;rc[i]=i;}}
  while(hn){E e=pop();od[n++]=e.i;int x=e.i%W,y=e.i/W;int s=hs(x,y,it)&7;for(int z=0;z<8;z++){int k=(z+s)&7,X=x+DX[k],Y=y+DY[k];if(X<0||Y<0||X>=W||Y>=H)continue;int j=Y*W+X;if(in[j])continue;in[j]=1;rc[j]=e.i;if(h[j]<e.k+1e-4f)h[j]=e.k+1e-4f;push(h[j]+(k&1?.0f:0),j);}}
  // steepest receiver
  for(int i=0;i<N;i++){ar[i]=1;int x=i%W,y=i/W;if(rc[i]==i)continue;f b=0;for(int k=0;k<8;k++){if(x+DX[k]<0||y+DY[k]<0||x+DX[k]>=W||y+DY[k]>=H)continue;int j=(y+DY[k])*W+x+DX[k];f g=(h[i]-h[j])/(k&1?1.4142f:1);if(g>b){b=g;rc[i]=j;}}}
  // order by height for accumulation
  hn=0;for(int i=0;i<N;i++)push(h[i],i);for(int i=0;i<N;i++)od[i]=pop().i;
  for(int k=N-1;k>=0;k--){int i=od[k];if(rc[i]!=i)ar[rc[i]]+=ar[i];}
  for(int k=0;k<N;k++){int i=od[k],r=rc[i];if(r==i)continue;f L=(abs(i-r)==1||abs(i-r)==W)?1:1.4142f,K=.020f*(.7f+.6f*vn((i%W)/60.,(i/W)/60.,90))*sqrtf(ar[i])/L;h[i]=(h[i]+up[i]*.16f+K*h[r])/(1+K);}
  if(it%2==0){static f t[N];memcpy(t,h,sizeof h);for(int y=1;y<H-1;y++)for(int x=1;x<W-1;x++){int i=y*W+x;if(wd[i]>0)h[i]+=.10f*(t[i-1]+t[i+1]+t[i-W]+t[i+W]-4*t[i]);}}}
 char b[400];f*p[3]={h,wd,ar};const char*nm[3]={"h","w","a"};for(int k=0;k<3;k++){sprintf(b,"%s/%s.f32",o,nm[k]);FILE*F=fopen(b,"wb");fwrite(p[k],4,N,F);fclose(F);}
 f mx=0;for(int i=0;i<N;i++)if(h[i]>mx)mx=h[i];printf("max %f\n",mx);}
