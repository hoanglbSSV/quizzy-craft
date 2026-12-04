import json, pathlib, subprocess
from PIL import Image, ImageFilter

root=pathlib.Path.cwd()
folder=root/'images/documentary/roswell-airl-part-1/prepared'
folder.mkdir(parents=True,exist_ok=True)
book=Image.open(root/'images/documentary/roswell-airl-part-1/a07-alien-interview-cover.jpg').convert('RGB')
canvas=Image.new('RGB',(1920,1080),'#111918')
shadow=Image.new('RGB',(1920,1080),'#111918')
cover=book.resize((int(book.width*880/book.height),880),Image.Resampling.LANCZOS)
x,y=(1920-cover.width)//2,100
shadow.paste('#060909',(x-22,y-12,x+cover.width+32,y+cover.height+28))
canvas=shadow.filter(ImageFilter.GaussianBlur(24))
canvas.paste(cover,(x,y))
canvas.save(folder/'a07-cover-layout.png')
for clip,still in [('c01','a01-silent-room.png'),('c02','a03-parcel-on-desk.png'),('c03','a12-desert-road-night.png'),('c04','a17-airl-portrait.png')]:
    output=folder/f'{clip}-still-motion.mp4'
    vf="scale=2304:1296:force_original_aspect_ratio=increase,crop=2304:1296,zoompan=z='1.015+0.00025*on':x='iw/2-iw/zoom/2':y='ih/2-ih/zoom/2':d=180:s=1920x1080:fps=30,format=yuv420p"
    subprocess.run(['ffmpeg','-v','error','-y','-i',str(root/'images/documentary/roswell-airl-part-1'/still),'-vf',vf,'-frames:v','180','-an','-c:v','libx264','-preset','fast','-crf','17','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-movflags','+faststart',str(output)],check=True)
    print(f'Prepared {output.name}',flush=True)
