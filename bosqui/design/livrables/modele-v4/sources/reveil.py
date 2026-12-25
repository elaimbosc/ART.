# Ecran de reveil : le + du site de Laurent, noir sur blanc, centre dans la zone visible sous le bonnet
from PIL import Image,ImageDraw
S=466;K=8;CX,CY,W=233,292,270
def plus(im,cx,cy,w,fill):
    d=ImageDraw.Draw(im);h,q=w/2,w/4
    d.rectangle([(cx-q)*K,(cy-h)*K,(cx+q)*K-1,(cy+h)*K-1],fill=fill);d.rectangle([(cx-h)*K,(cy-q)*K,(cx+h)*K-1,(cy+q)*K-1],fill=fill)
def out(im,n):im.resize((S,S),Image.BOX).save('/home/claude/oeil/'+n)
i=Image.new('RGB',(S*K,S*K),'white');plus(i,CX,CY,W,(0,0,0));out(i,'reveil_466.png')
i=Image.new('RGBA',(S*K,S*K),(0,0,0,0));plus(i,CX,CY,W,(0,0,0,255));out(i,'plus_466.png')
