// gcc -O3 -march=native -ffast-math -fopenmp terrain.c -lm -o /tmp/terrain && /tmp/terrain <outdir>
// The valley behind the tunnel: heights, hydraulic erosion, low sun with cast shadow, sky light and paint. Metres, X right, Y up, -Z forward, road level at the portal = 0.
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define G 1024
#define CELL 8.f
#define X0 -3400.f
#define Z0 -7000.f
#define NN 1024
#define NC 1.f
#define NX0 -420.f
#define NZ0 -940.f
typedef float f;
static f cl(f x,f a,f b){return x<a?a:x>b?b:x;} static f ss(f a,f b,f x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);} static f mx(f a,f b,f t){return a+(b-a)*t;}
static unsigned hs(int x,int y,int s){unsigned h=x*374761393u+y*668265263u+s*2147483647u;h=(h^(h>>13))*1274126177u;return h^(h>>16);}
static f vn(f x,f y,int s){int i=floorf(x),j=floorf(y);f a=x-i,b=y-j;a=a*a*a*(a*(a*6-15)+10);b=b*b*b*(b*(b*6-15)+10);
#define Q(p,q) (hs(p,q,s)&0xffff)/65535.f
 return mx(mx(Q(i,j),Q(i+1,j),a),mx(Q(i,j+1),Q(i+1,j+1),a),b);}
static f fbm(f x,f y,int o,int s){f v=0,a=.5,n=0;for(int i=0;i<o;i++){v+=a*vn(x,y,s+i);n+=a;a*=.5;f t=x*1.62f-y*1.18f;y=x*1.18f+y*1.62f;x=t+7;}return v/n;}
static f rid(f x,f y,int o,int s){f v=0,a=.5,n=0,w=1;for(int i=0;i<o;i++){f r=1-fabsf(2*vn(x,y,s+i)-1);r*=r;v+=a*r*w;n+=a;w=cl(r*1.6f,0,1);a*=.5;f t=x*1.62f-y*1.18f;y=x*1.18f+y*1.62f;x=t+3;}return v/n;}
/* road: s along, starts at -400, portal at s=0 */
#define RN 1900
static f rx[RN],rz[RN],ry[RN],rh[RN];
static void road(){f x=0,z=400,h=0;for(int i=0;i<RN;i++){f s=-400+i*4;rx[i]=x;rz[i]=z;rh[i]=h;
  f k=s<45?0:s<270?-.0024f*ss(45,110,s)*(1-ss(230,270,s)):.0016f*sinf((s-270)/210)*ss(270,330,s)*(1-ss(2600,3000,s)); h+=k*4;x-=sinf(h)*4;z-=cosf(h)*4;
  ry[i]=s<0?0:s<60?-.0002f*s*s: -.72f-.05f*(s-60)*(1-ss(2600,3200,s)*.6f);}
 }
static void near(f x,f z,f*s,f*d,f*y){f b=1e18;int k=0;for(int i=0;i<RN;i+=8){f a=x-rx[i],c=z-rz[i],q=a*a+c*c;if(q<b){b=q;k=i;}}b=1e18;int lo=k<8?0:k-8,hi=k>RN-10?RN-2:k+8;f bs=0,bd=0,by=0;
 for(int i=lo;i<=hi;i++){f ax=rx[i+1]-rx[i],az=rz[i+1]-rz[i],t=cl(((x-rx[i])*ax+(z-rz[i])*az)/16,0,1),a=x-rx[i]-ax*t,c=z-rz[i]-az*t,q=a*a+c*c;if(q<b){b=q;bs=-400+(i+t)*4;f cr=ax*(z-rz[i])-az*(x-rx[i]);bd=cr>0?sqrtf(q):-sqrtf(q);by=mx(ry[i],ry[i+1],t);}}*s=bs;*d=bd;*y=by;}
#define WATER -233.f
static f river(f s){return -830+120*sinf(s/430+.6f)+50*sinf(s/170);}
static f lake(f s){return 60+190*exp(-powf((s-1050)/420,2));}
static f base(f x,f z){f s,d,y;near(x,z,&s,&d,&y);f wx=x+130*(fbm(x/520,z/520,3,11)-.5f),wz=z+130*(fbm(x/520+9,z/520,3,17)-.5f),r1=rid(wx/900,wz/900,6,31),r2=rid(wx/1500+4,wz/1500,7,51),lo=fbm(x/260,z/260,5,71),h;
 if(d>0){f u=1-expf(-d/520);h=y+u*(210+900*r1*ss(0,900,d))+ss(10,120,d)*60*(lo-.45f)+ss(900,2600,d)*300*r2;}
 else{f e=-d,fl=-225+16*(lo-.5f)*2; h=mx(y,fl,1-powf(1-cl(e/560,0,1),1.9f))-ss(20,160,e)*(1-ss(380,620,e))*70*(rid(wx/330,wz/330,5,91)-.40f);
  f far=ss(1080,2300,e);h+=far*(260+900*r2)+ss(2300,4600,e)*(200+700*r1);
  f a=d-river(s),w=lake(s);h=mx(WATER-7,h,ss(w*.75f,w+90,fabsf(a)));}
 f sp=(1-ss(-70,-6,s))*(1-ss(130,330,-d));h+=sp*(105+70*lo); // the spur that the tunnel goes through
 return h;}
static f *H,*N;static unsigned rs=12345;static f rnd(){rs=rs*1664525u+1013904223u;return (rs>>8)/16777216.f;}
static void erode(f*h,int n,int drops,f cell){for(int k=0;k<drops;k++){f x=rnd()*(n-4)+1,y=rnd()*(n-4)+1,dx=0,dy=0,v=1,w=1,sed=0;for(int l=0;l<64;l++){int i=x,j=y;f a=x-i,b=y-j;f*q=h+j*n+i;f gx=(q[1]-q[0])*(1-b)+(q[n+1]-q[n])*b,gy=(q[n]-q[0])*(1-a)+(q[n+1]-q[1])*a,h0=q[0]*(1-a)*(1-b)+q[1]*a*(1-b)+q[n]*(1-a)*b+q[n+1]*a*b;
   dx=dx*.06f-gx*.94f;dy=dy*.06f-gy*.94f;f L=sqrtf(dx*dx+dy*dy);if(L<1e-5)break;dx/=L;dy/=L;f nx=x+dx,ny=y+dy;if(nx<1||ny<1||nx>n-3||ny>n-3)break;int I=nx,J=ny;f A=nx-I,B=ny-J;f*p=h+J*n+I;f h1=p[0]*(1-A)*(1-B)+p[1]*A*(1-B)+p[n]*(1-A)*B+p[n+1]*A*B,dh=h1-h0,cap=fmaxf(-dh/cell,.012f)*v*w*7*cell/8;
   if(sed>cap||dh>0){f e=dh>0?fminf(dh,sed):(sed-cap)*.28f;sed-=e;q[0]+=e*(1-a)*(1-b);q[1]+=e*a*(1-b);q[n]+=e*(1-a)*b;q[n+1]+=e*a*b;}
   else{f e=fminf((cap-sed)*.30f,-dh);sed+=e;static const f W[5]={.06f,.12f,.16f,.12f,.06f};for(int m=-1;m<=2;m++)for(int c=-1;c<=2;c++){int yy=j+m,xx=i+c;if(xx<0||yy<0||xx>=n||yy>=n)continue;h[yy*n+xx]-=e*.0625f;}(void)W;}
   v=sqrtf(fmaxf(0,v*v-dh/cell*.6f));w*=.985f;x=nx;y=ny;}}}
static f samp(f*h,int n,f x,f y){x=cl(x,0,n-1.001f);y=cl(y,0,n-1.001f);int i=x,j=y;f a=x-i,b=y-j;f*q=h+j*n+i;return (q[0]*(1-a)+q[1]*a)*(1-b)+(q[n]*(1-a)+q[n+1]*a)*b;}
static f cub(f*h,int n,f x,f y){x=cl(x,1,n-2.01f);y=cl(y,1,n-2.01f);int i=x,j=y;f a=x-i,b=y-j,w[4],u[4];for(int k=0;k<2;k++){f t=k?b:a,*q=k?u:w;q[0]=(1-t)*(1-t)*(1-t)/6;q[1]=(3*t*t*t-6*t*t+4)/6;q[2]=(-3*t*t*t+3*t*t+3*t+1)/6;q[3]=t*t*t/6;}f v=0;for(int m=0;m<4;m++)for(int c=0;c<4;c++)v+=u[m]*w[c]*h[(j+m-1)*n+i+c-1];return v;}
static f hg(f x,f z){return cub(H,G,(x-X0)/CELL,(z-Z0)/CELL);}
static int inn(f x,f z){return x>NX0+2&&z>NZ0+2&&x<NX0+NN-3&&z<NZ0+NN-3;}
static f hall(f x,f z){return inn(x,z)?samp(N,NN,(x-NX0)/NC,(z-NZ0)/NC):hg(x,z);}
static f cut(f x,f z,f h){f s,d,y;near(x,z,&s,&d,&y);if(s<-3||s>3200)return h;f e=fabsf(d),w=5.6f;if(s>38&&s<125&&d<0)w+=11*ss(38,60,s)*(1-ss(100,125,s)); // a lay-by on the valley side
 f lim=(e-w)*(d>0?1.15f:.62f);if(e<w)return y-.14f; f lo=y-.14f-lim-.4f*ss(0,3,e-w),hi=y-.14f+lim;return cl(h,lo,hi);}
static const f SUN[3]={-.4311f,.1822f,-.8838f}; // 26 degrees left of straight ahead, 10.5 degrees high
static void save(const char*d,const char*n,void*p,size_t k){char b[500];sprintf(b,"%s/%s",d,n);FILE*o=fopen(b,"wb");fwrite(p,1,k,o);fclose(o);}
static void lin(const char*h,f*o){int v;sscanf(h,"%x",&v);for(int i=0;i<3;i++){f c=((v>>(16-8*i))&255)/255.f;o[i]=powf(c,2.2f);}}
static void bake(const char*dir,const char*nm,int T,f x0,f z0,f size,int nr){f*C=malloc(T*T*3*sizeof(f));unsigned char*M=malloc(T*T*2);
 f gold[3],green[3],dry[3],rock[3],rock2[3],wood[3],field[3],sand[3];lin("b99a4e",gold);lin("6f8446",green);lin("a88b58",dry);lin("8c7d72",rock);lin("6a5f60",rock2);lin("35492f",wood);lin("c0a765",field);lin("a3977c",sand);
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<T;j++)for(int i=0;i<T;i++){f px=size/T,x=x0+(i+.5f)*px,z=z0+(j+.5f)*px,e=nr?1.f:7.f,h=hall(x,z),nx=(hall(x-e,z)-hall(x+e,z))/(2*e),nz=(hall(x,z-e)-hall(x,z+e))/(2*e),L=1/sqrtf(1+nx*nx+nz*nz),ny=L;nx*=L;nz*=L;
  f s,d,y;near(x,z,&s,&d,&y);f n1=fbm(x/90,z/90,5,131),n2=fbm(x/14,z/14,4,151),n3=fbm(x/3.1f,z/3.1f,4,171),st=1-ny; // steepness
  f R=ss(.20f,.34f,st+.10f*(n2-.5f)+.06f*(n1-.5f)),W=ss(.50f,.60f,n1+.25f*(fbm(x/420,z/420,3,191)-.5f)+.10f*(ss(-200,-80,h)-ss(260,430,h)))*(1-R)*(1-ss(330,470,h+60*n1))*ss(-226,-205,h);if(fabsf(d)<34&&s>-5)W*=ss(14,34,fabsf(d));
  f a[3];for(int c=0;c<3;c++){f g=mx(gold[c],green[c],ss(.35f,.65f,n1*.6f+n2*.4f));g=mx(g,dry[c],ss(.52f,.7f,n2));g*=.78f+.44f*n3;f strata=.5f+.5f*sinf((h+14*n1)*.42f+n2*5);f r=mx(rock[c],rock2[c],strata*.7f+.3f*n3)*(.75f+.5f*n2);a[c]=mx(g,r,R);a[c]=mx(a[c],wood[c]*(.7f+.6f*n2),W*.85f);}
  if(h<-205&&!nr){int fx=floorf((x*.92f+z*.39f)/95+.6f*n1),fz=floorf((z*.92f-x*.39f)/62);f t=(hs(fx,fz,5)&255)/255.f,k=ss(-205,-213,h)*(1-W)*.8f;for(int c=0;c<3;c++)a[c]=mx(a[c],mx(field[c],t>.6f?green[c]:dry[c],t)*(.8f+.35f*n2),k);}
  f shore=1-ss(WATER+.6f,WATER+5,h);for(int c=0;c<3;c++)a[c]=mx(a[c],sand[c]*.7f,shore);
  if(s>-3&&s<3200){f v=1-ss(5.2f,8.5f,fabsf(d)+2*(n3-.5f));for(int c=0;c<3;c++)a[c]=mx(a[c],sand[c]*(.55f+.3f*n3),v*(d<-5||nr?1:.7f));}
  if(s>-3&&fabsf(d)<4.6f)for(int c=0;c<3;c++)a[c]=mx(a[c],.175f,1-ss(3.9f,4.5f,fabsf(d)));
  // sun with soft cast shadow
  f sh=1,t=nr?2:14;for(int k=0;k<190;k++){f q=h+t*SUN[1]+.6f-hall(x+SUN[0]*t,z+SUN[2]*t);if(q<sh*t*.022f)sh=cl(q/(t*.022f),0,1);if(sh<=0||h+t*SUN[1]>1500)break;t+=fmaxf(nr?1.2f:6,t*.032f);}
  f nl=fmaxf(0,nx*SUN[0]+ny*SUN[1]+nz*SUN[2]);nl=nl*.85f+.15f*ss(-.12f,.3f,nx*SUN[0]+ny*SUN[1]+nz*SUN[2]); // grass and leaves let some low light through
  f occ=0;static const f D[8][2]={{1,0},{.7f,.7f},{0,1},{-.7f,.7f},{-1,0},{-.7f,-.7f},{0,-1},{.7f,-.7f}};for(int k=0;k<8;k++){f m=0;for(f r=nr?6:22;r<(nr?130:700);r*=1.75f){f u=(hall(x+D[k][0]*r,z+D[k][1]*r)-h)/r;if(u>m)m=u;}occ+=m/sqrtf(1+m*m);}f ao=cl(1-occ/8*1.15f,.12f,1);
  f back=ss(-.2f,1,-(nx*SUN[0]+nz*SUN[2]));f E[3]={5.4f*sh*nl+ao*.46f+ao*.10f*(1-back),3.25f*sh*nl+ao*.56f,1.50f*sh*nl+ao*.82f};
  for(int c=0;c<3;c++)C[(j*T+i)*3+c]=a[c]*E[c]; M[(j*T+i)*2]=(unsigned char)(255*W);M[(j*T+i)*2+1]=(unsigned char)(255*sh);}
 save(dir,nm,C,T*T*3*sizeof(f));char b[90];sprintf(b,"%s.wood",nm);save(dir,b,M,T*T*2);free(C);free(M);}
int main(int c,char**v){road();H=malloc(G*G*4);N=malloc(NN*NN*4);
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<G;j++)for(int i=0;i<G;i++)H[j*G+i]=base(X0+i*CELL,Z0+j*CELL);
 erode(H,G,1500000,CELL);for(int j=0;j<G;j++)for(int i=0;i<G;i++)if(H[j*G+i]<WATER-8)H[j*G+i]=WATER-8;
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<NN;j++)for(int i=0;i<NN;i++){f x=NX0+i*NC,z=NZ0+j*NC,h=hg(x,z),e=2.5f,sl=hypotf(hg(x+e,z)-hg(x-e,z),hg(x,z+e)-hg(x,z-e))/(2*e);f ed=ss(0,60,fminf(fminf(i,NN-1-i),fminf(j,NN-1-j)));N[j*NN+i]=h+ed*(ss(.35f,.95f,sl)*9*(rid(x/38,z/38,5,211)-.42f)+1.6f*(fbm(x/17,z/17,4,231)-.5f));}
 erode(N,NN,260000,NC*3);
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<NN;j++)for(int i=0;i<NN;i++)N[j*NN+i]=cut(NX0+i*NC,NZ0+j*NC,N[j*NN+i]);
 #pragma omp parallel for schedule(dynamic,8)
 for(int j=0;j<G;j++)for(int i=0;i<G;i++)H[j*G+i]=cut(X0+i*CELL,Z0+j*CELL,H[j*G+i]);
 save(v[1],"far.h",H,G*G*4);save(v[1],"near.h",N,NN*NN*4);f*P=malloc(RN*16);for(int i=0;i<RN;i++){P[i*4]=rx[i];P[i*4+1]=ry[i];P[i*4+2]=rz[i];P[i*4+3]=rh[i];}save(v[1],"road.f",P,RN*16);
 int T=c>2?atoi(v[2]):2048;bake(v[1],"far.c",T,X0,Z0,G*CELL,0);bake(v[1],"near.c",T,NX0,NZ0,NN*NC,1);return 0;}
