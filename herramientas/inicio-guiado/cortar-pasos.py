# Corta pasos sueltos de una grabación de alguien andando por el agua: cada uno empieza en el golpe y se apaga solo. Los deja en un archivo, separados por silencio.
# Uso: python cortar-pasos.py <grabación> <salida.mp3> <cuántos>
import numpy as np, subprocess, sys
SR=44100; src,out,n=sys.argv[1],sys.argv[2],int(sys.argv[3])
x=np.frombuffer(subprocess.run(['ffmpeg','-loglevel','error','-i',src,'-ac','1','-ar',str(SR),'-af','highpass=f=140:p=2,lowpass=f=8000','-f','f32le','-'],capture_output=True).stdout,np.float32).copy()
def band(a,lo,hi):
    f=np.fft.rfft(a); q=np.fft.rfftfreq(len(a),1/SR); f[(q<lo)|(q>hi)]=0; return np.fft.irfft(f,len(a))
H=220; b=band(x,400,3500); w=np.convolve([np.sqrt((b[k:k+H]**2).mean()) for k in range(0,len(b)-H,H)],np.ones(4)/4,'same'); ms=lambda v:int(v*SR/H/1000)
c=[]
for k in range(ms(150),len(w)-ms(400)):
    if w[k]<w[k-ms(60):k+ms(300)].max(): continue      # el máximo del paso, y nada más fuerte detrás
    before=w[k-ms(140):k-ms(70)].mean(); body=w[k:k+ms(160)].mean()
    c.append((w[k]/before*(body/w[k])**.5*w[k]**.5,k,w[k]/before))
def good(k):
    # Fuera los chasquidos (mucho agudo o un pico sin cuerpo) y los que golpean tarde.
    i=k*H; z=x[max(0,i-int(.05*SR)):i+int(.25*SR)]; f=abs(np.fft.rfft(z))**2; q=np.fft.rfftfreq(len(z),1/SR); hi=f[q>3500].sum()/f.sum(); crest=abs(z).max()/np.sqrt((z**2).mean()); at=abs(z).argmax()/SR*1000
    e=np.cumsum(z**2)/(z**2).sum(); long=(np.searchsorted(e,.9)-np.searchsorted(e,.1))/SR*1000   # una gota suelta dura menos que un paso
    return hi<.12 and crest<8 and at<85 and long>70
c=[v for v in c if good(v[1])]; c.sort(reverse=True); pick=[]
for s,k,r in c:
    if all(abs(k-j)>ms(250) for j,_ in pick): pick.append((k,r))
    if len(pick)==n: break
gap=np.zeros(int(.16*SR)); parts=[gap]
for k,r in sorted(pick):
    a=k*H; j=a
    while j>a-int(.035*SR) and w[j//H]>w[k]*.22: j-=H
    L=int(.34*SR); s=x[j:j+L].copy(); t=np.arange(len(s))/SR; top=(a-j)/SR; s*=np.where(t>top+.07,np.exp(-(t-top-.07)*9),1); f=int(.004*SR); s[:f]*=np.linspace(0,1,f); g=int(.06*SR); s[-g:]*=np.cos(np.linspace(0,np.pi/2,g))**2
    m=abs(s).max(); q=np.sort(abs(s))[int(len(s)*.995)]; s=np.tanh(s/(q*1.3))*q*1.3; e=np.sqrt((s[:int(.2*SR)]**2).mean()); s*=.13/e; print(f'{k*H/SR:.2f}s golpe a {top*1000:.0f} ms, sube x{r:.1f}, pico {abs(s).max():.2f}'); parts+=[s,gap]
y=np.concatenate(parts); y*=min(1,.9/abs(y).max())
subprocess.run(['ffmpeg','-loglevel','error','-y','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','80k',out],input=y.astype(np.float32).tobytes())
