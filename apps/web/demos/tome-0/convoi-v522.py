from pathlib import Path
import json,shutil,subprocess as sp,os,sys
o=Path(__file__).resolve().parents[4]/'output/tome-0-tour'
d=o/'.v522';d.mkdir(exist_ok=True)
groups={'route':[0,7,9,10,11,13,16,21,28,32,33,35,41,61,62,66,67,75,76,80,82,84],'foret':[0,1,6,36,38,39,41],'force':[0,11],'retour':list(range(6,17)),'marche':[0,1,2,3,4,5,6,7],'exil':[0,*range(22,31)]}
def records(key):
 src=o/('.v521' if key=='force' else '.v520' if key=='foret' else '.v520/'+key)
 return [r for r in json.loads((src/'scenes.json').read_text()) if key!='force' or r.get('restore')=='force']
if __name__=='__main__':
 for name in ['tracks','captions']:shutil.copyfile(o/'.v521'/(name+'.json'),d/(name+'.json'))
 rows=[records(k)[i] for k in (sys.argv[1:] or groups) for i in groups[k]]
 (d/'scenes.json').write_text(json.dumps(rows))
 sp.run(['node','render-v3.cjs'],env=dict(os.environ,FINISH_RENDER='1',FILM_DIR=str(d),V5='1',V32='1',V34='1',REPAIR='1',DUB='1',V32_SOURCE=str(o/'.v42/src')),check=True)
