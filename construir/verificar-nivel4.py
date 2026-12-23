import json,re,sys
from math import comb,exp,sqrt,ceil,floor,factorial
from statistics import NormalDist
ND=NormalDist(); F=ND.cdf; inv=ND.inv_cdf
num=lambda s: float(s.replace('.','').replace(',','.'))
up=lambda x: ceil(round(x,7)); dn=lambda x: floor(round(x,7))
def H(c,n,k,N): return sum(comb(k,x)*comb(N-k,n-x) for x in range(0,min(c,k,n)+1))/comb(N,n)
def B(c,n,p): return sum(comb(n,x)*p**x*(1-p)**(n-x) for x in range(0,c+1))
def Po(c,l): return sum(exp(x*__import__('math').log(l)-l-__import__('math').lgamma(x+1)) for x in range(0,c+1))
def nums(x):
    # todos los números en orden, con marca de %
    return [(num(a),bool(b)) for a,b in re.findall(r'(\d[\d.]*(?:,\d+)?)(\s?%)?',x)]
def V(x): return [a/100 if b else a for a,b in nums(re.sub(r'\.(\s|$)',r' \1',x))]
def nc(li,ls,m,s): return F((li-m)/s),1-F((ls-m)/s)
def estable(P):
    v=[.25]*4
    for _ in range(200000):
        w=[sum(v[i]*P[i][j] for i in range(4)) for j in range(4)]
        w=[(a+b)/2 for a,b in zip(v,w)]
        if max(abs(a-b) for a,b in zip(v,w))<1e-14: break
        v=w
    return v
def fundamentos(x,t):
    Q,T,d,A,lo,hi,inv_,cp=V(x); k=A/d**2; s=(hi-lo)/6; b=(hi+lo)/2-T; L0=k*(s*s+b*b); L1=k*(d/(3*cp))**2
    return [k,s,L0,L1,inv_/(Q*(L0-L1))]
def capacidad(x,t):
    v1,d1,m1,va,v2,W,cp,ci,M=V(x.replace('cm²','')); a=sum(nc(v1-d1,v1+d1,m1,sqrt(va))); s=W/6/cp; m=v2-W/2+3*ci*s; b=sum(nc(v2-W/2,v2+W/2,m,s)); return [a,s,m,b,up(M/((1-a)*(1-b)))]
def despejes(x,t):
    L,W,p,lo=V(x); z=inv(1-p); s=(L-lo)/(3+z); m=lo+3*s; q=F((L-W-m)/s); return [z,s,m,q,1-q-p]
def reproceso(x,t):
    Q,ci,cs,a,cu,b,ai,wi,m=V(x); i=F(-3*ci); y=1-F(3*cs); La=1-i-y+y*a*b; v=ai-3; An=F(v+wi/2)-F(v-wi/2); return [y,La,An,Q*La*An,Q*i*An*m,Q*y*a*cu]
def cadena(x,t):
    _,u,Q,vn,W,lo,hi,n,p,Rt,S,ta,re_,caj,da=V(x.replace('cm²','')); s=(hi-lo)/6; m=(hi+lo)/2; c=1-sum(nc(vn-W/2,vn+W/2,m,s)); cu=Q*c*p**n; ct=Po(int(re_)-1,S*ta); k=min(cu,Rt*ct/u); return [c,cu,ct,k,dn(k/caj)*(1-da)*caj]
def cartas(x,t):
    k,n,_=V(x); X=[int(a[1]) for a in t]; z=inv(.975); f=lambda q:(dn(n*q-z*sqrt(n*q*(1-q))),up(n*q+z*sqrt(n*q*(1-q)))); p=sum(X)/n/k; L=f(p); fu=[i for i,a in enumerate(X) if a>L[1] or a<L[0]]; assert len(fu)==1,fu; Y=[a for i,a in enumerate(X) if i!=fu[0]]; p2=sum(Y)/n/(k-1); L2=f(p2); assert all(L2[0]<=a<=L2[1] for a in Y); return [p,L[1],fu[0]+1,p2,L2[1]]
def potencia(x,t):
    D,k,_,nA,LA,_,nB,w,a,b=V(x); p0=D/k; p1=p0+a/b; s=lambda p,n: sqrt(p*(1-p)/n); zA=(LA-p0)/s(p0,nA); aA=2*(1-F(zA)); zp=inv(1-w); L=p1+zp*s(p1,nB); zB=(L-p0)/s(p0,nB); aB=2*(1-F(zB)); return [zA,aA,zp,zB,aB,'Diseño 1' if aA<aB else 'Diseño 2']
def ats(x,t):
    D,k,c,n,q,a,b,T=V(x); p0=D/k; p1=p0+a/b; L=p0+inv(.975)*sqrt(p0*(1-p0)/n); assert n*(1-p1)>=5; P=1-F((L-p1)/sqrt(p1*(1-p1)/n)); A=q/P; h=dn(T/A); return [L,P,A,h,q/.05*h/60]
def costos(x,t):
    y=re.sub(r'(\d+):(\d\d)',lambda m:str(int(m[1])*60+int(m[2])),x); u0,L,n,k,d1,ab,ci,h,pr,Dc,hc,q,cA,cu,cH=V(y); z=(L-u0)/sqrt(u0/n); al=2*(1-F(z)); N=0
    for d in range(int(d1),int(Dc)+1):
        m=pr
        while m<ci:
            if d<Dc or m<hc: N+=1
            m+=h
    u1=u0*(1+q); assert u1<10; P=1-Po(up(L*n),u1*n); fa=N/(k/al)*cA; A=k/P*h; return [al,N,fa,P,A,fa+A/60*cH+(N+k/P)*n*cu]
def coc(x,t):
    Lt,M,cm,b,_,nA,rA,_,nB,rB,ck=V(x); a=1-cm; kA=up(a*M); kR=up(a*b*M); f=lambda n,r:(1-H(int(r)-1,int(n),kA,int(M)),H(int(r)-1,int(n),kR,int(M))); A=f(nA,rA); C=f(nB,rB); e=abs(A[0]-A[1])<abs(C[0]-C[1]); n,r_=(nA,rA) if e else (nB,rB); p=1-F(3*ck); return [*A,*C,'Plan 1' if e else 'Plan 2',Lt*H(int(r_)-1,int(n),up(p*M),int(M))]
# planes leídos a mano de la tabla impresa: (lote, nivel, NCA) -> reducido y normal
MIL={(1500,'II',6.5):((50,7,10),(125,14)),(2000,'II',6.5):((50,7,10),(125,14)),(2400,'II',4):((50,5,8),(125,10)),(5000,'II',4):((80,7,10),(200,14)),(4000,'II',6.5):((80,10,13),(200,21)),(8000,'III',4):((125,10,13),(315,21)),(2800,'III',6.5):((80,10,13),(200,21)),(1400,'III',10):((50,10,13),(125,21))}
def mil(x,t):
    niv=re.search(r'nivel general (I+)',x)[1]; v=V(x.replace('MIL-STD-105E','')); _,u,QT,pt,QS,ps,M,cm=v; p=1-(1-pt)*(1-ps)**u; L=dn(min(QT,dn(QS/u))/M); (n,a,r),(n2,a2)=MIL[(int(M),niv,round((1-cm)*100,1))]; k=up(p*M); M=int(M); P=H(a,n,k,M)+(H(r-1,n,k,M)-H(a,n,k,M))*H(a2,n2,k,M); return [p,L,n,P,P*L*M]
def rbc(x,t):
    Lt,M,p,cm,cr,rp=V(x); T={round(num(re.sub(r'\s?%','',a)),1):num(b) for a,b in t}; al=T[round(cm*100,1)]; be=1-T[round(cr*100,1)]; A,Cc=1-cm,1-cr; za,zb=abs(inv(al)),abs(inv(be)); g=Cc/A; L1=((za+zb*sqrt(g))/(g-1))**2; n=up(L1/A); c=up(L1+za*sqrt(L1)); N2=M-n+rp*n; return [al,be,n,c,(M-n)*p/N2,H(c,n,up(p*M),int(M))*Lt*N2]
def csp(x,t):
    x=x.replace('CSP-3',''); v=V(x); Q,vn,d,mu,s,_,i,_,fr,k,_,fk=v[:12]; m=int(re.search(r'se revisan (\d+) varillas consecutivas',x)[1]); w=int(re.search(r'si hay (\d+) o más',x)[1]); k=int(k); p=sum(nc(vn-d,vn+d,mu,s))
    # enumeración de todas las secuencias de la revisión consecutiva
    e=[0,0,0,0]; ve=0
    import itertools
    for sq in itertools.product([0,1],repeat=m):
        nn=0; mal=0
        for q in sq:
            nn+=1; mal+=q
            if mal==3: break
        pr=1
        for q in sq: pr*=p if q else 1-p
        ve+=pr*nn
        if nn==m and mal<=1: e[1]+=pr
        elif nn<m: e[2]+=pr
        else: e[0]+=pr
    z0=(1-p)**k; z3=1-B(w-1,k,p); P=[[1-(1-p)**i,(1-p)**i,0,0],[0,1-p,p,0],[z3,z0,0,1-z0-z3],e]; pi=estable(P); I=Q*pi[0]+Q/fr*pi[1]+Q/fk*pi[2]+ve*pi[3]; return [p,(1-p)**i,1-z0-z3,e[2],pi[0],I,p*(1-I/Q)]
def ensamble(x,t):
    _,u,_,Lt,M,pA,n,r_,Q,I,pi,ps,S,ta,mx,caj=V(x.replace('cm²','')); k=up(pA*M); qA=H(int(r_)-1,int(n),k,int(M))*Lt*M; vol=Q-I*ps; L=(Q*(pi+ps)-I*(pi+ps))/vol; pC=1-Po(int(mx),S*ta); c=(1-pA)*(1-L)**u*(1-pC); return [qA,vol,L,pC,c,dn(min(dn(qA),dn(vol/u))*c/caj)]
mal=n=0
for e in json.load(open(sys.argv[1])):
    try: R=globals()[e['t']](e['x'],e.get('tab'))
    except Exception as ex: print('NO LEÍ',e['t'],e['s'],type(ex).__name__,ex); mal+=1; continue
    for i,(a,b) in enumerate(zip(R,e['r'])):
        n+=1
        if (a!=b) if isinstance(b,str) else abs(a-b)>1e-6*max(1e-3,abs(b)): mal+=1; print('DIFIERE',e['t'],e['s'],i+1,a,b) if mal<30 else 0
    if len(R)!=len(e['r']): print('faltan pasos',e['t'],len(R),len(e['r'])); mal+=1
print(n,'respuestas resueltas aparte,',mal,'diferencias')
