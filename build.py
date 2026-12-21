"""Generate the static film portfolio from content.json. Python 3, no dependencies."""
from pathlib import Path
from html import escape as e
import json
R=Path(__file__).resolve().parent
D=json.loads((R/'content.json').read_text())
L=json.loads((R/'legal-content.json').read_text())

def img(path, alt='', eager=False):
    w,h=D.get('image_sizes',{}).get(path,[1600,900])
    return f'<img src="@/{e(path,quote=True)}" alt="{e(alt,quote=True)}" width="{w}" height="{h}" loading="{"eager" if eager else "lazy"}" decoding="async">'

def socials():
    return f'<div class="contact-links"><a href="{e(D["social"]["instagram"])}" target="_blank" rel="noopener noreferrer">Instagram ↗</a><a href="{e(D["social"]["linkedin"])}" target="_blank" rel="noopener noreferrer">LinkedIn ↗</a><a href="tel:{e(D["contact"]["phone"].replace(" ",""))}">Telefon ↗</a><a href="@/bts/index.html">Behind the Scenes ↗</a></div>'

bio=(D['about'][0].replace('<p>','<p>Hi, ich bin Nick Drescher, ',1)+''.join(D['about'][1:])).replace('<br/><br/>','')
info=f'<div class="info-content"><h2 id="info-title">Nick Drescher</h2><div class="bio">{bio}</div>{socials()}</div>'

def page(key,title,body,board=False):
    prefix='../' if key else './'
    home=prefix+'index.html'
    html=f'''<!doctype html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#181818"><meta name="description" content="Filmportfolio von Nick Drescher."><title>{e(title)} | Nick Drescher</title><link rel="icon" href="{prefix}assets/images/logo.png"><link rel="stylesheet" href="{prefix}assets/gallery.css?v=centered4"><script src="{prefix}assets/gallery.js?v=centered4" defer></script></head>
<body class="{"board-page" if board else "content-page"}">
<header class="header"><a class="brand" href="{home}" aria-label="Nick Drescher – Startseite"><img src="{prefix}assets/images/logo.png" width="38" height="38" alt=""><span>Nick Drescher</span></a><nav aria-label="Navigation"><a href="{prefix}photo/index.html">Foto</a><a class="info-link" href="{prefix}contact/index.html" data-info>Info & Kontakt</a></nav></header>
<main id="main">{body.replace('@/',prefix)}</main>
<footer class="footer"><div><a href="{prefix}impressum/index.html">Impressum</a><a href="{prefix}datenschutz/index.html">Datenschutz</a></div></footer>
<dialog id="project-dialog" class="modal" aria-labelledby="modal-title"><div class="modal-header"><h2 id="modal-title"></h2><button class="close" type="button" data-close aria-label="Projekt schließen"><span class="close-icon" aria-hidden="true"></span></button></div><div class="modal-content" id="project-content"></div></dialog>
<dialog id="info-dialog" class="modal info-modal" aria-labelledby="info-title"><div class="modal-header"><span>Info & Kontakt</span><button class="close" type="button" data-close aria-label="Fenster schließen"><span class="close-icon" aria-hidden="true"></span></button></div>{info}</dialog>
<dialog id="image-dialog" class="image-modal" aria-label="Bildansicht"><button class="close" type="button" data-close aria-label="Bild schließen"><span class="close-icon" aria-hidden="true"></span></button><button class="image-arrow prev" type="button" aria-label="Vorheriges Bild">‹</button><img alt=""><button class="image-arrow next" type="button" aria-label="Nächstes Bild">›</button></dialog>
</body></html>'''
    dest=R/key;dest.mkdir(exist_ok=True);(dest/'index.html').write_text(html.replace('@/',prefix))

def board():
    cards=[]; templates=[]
    n=len(D['projects'])
    for i,p in enumerate(D['projects'],1):
        title=e(p['name']); cat=e(p['category']);year=e(p['year'])
        local=p.get('video')
        target='@/'+local if local else 'https://www.youtube.com/watch?v='+e(p['id'])
        imgpath=p.get('cover',p['image'])
        anchor=e(p.get("anchor","project-"+p["slug"]))
        cards.append(f'<a id="{anchor}" class="cover{" active" if i==1 else ""}" href="{target}" data-project="{i}" data-title="{title}" data-category="{cat}" data-year="{year}" aria-label="{title} öffnen">{img(imgpath,title,True)}<span class="cover-action" aria-hidden="true">↗</span></a>')
        bts=''.join(f'<button class="bts-image" type="button" data-image aria-label="{title} – BTS-Bild {j+1} vergrößern">{img(path,title+" – Behind the Scenes")}</button>' for j,path in enumerate(p['bts']))
        bts=f'<section class="bts-section"><h3>Behind the Scenes</h3><div class="bts-grid">{bts}</div></section>' if bts else ''
        awards=p.get('awards',[])
        award_html=''
        if awards:
            award_html='<section class="bts-section award-section"><h3>Auszeichnungen</h3><p>'+e(p['award_text'])+'</p><div class="bts-grid awards-grid">'+''.join(f'<button class="bts-image" type="button" data-image aria-label="{label} vergrößern">{img(path,label)}</button>' for path,label in zip(awards,['Urkunde – Potsdamer Schulfilmpreis','Urkunde – herausragende filmische Leistung','Foto der Preisverleihung']))+'</div></section>'
        note=f'<p class="note">{e(p["note"])}</p>' if p.get('note') else ''
        if local:
            player=f'<div class="player local-player"><video controls playsinline preload="metadata" poster="@/{p["image"]}" src="@/{local}" aria-label="{title}"></video></div><div class="film-meta"><span>{e(p["title"])}</span><span>{cat} / {year}</span></div>'
        else:
            player=f'<div class="player" data-video="{e(p["id"])}">{img(p["image"],title,True)}<button type="button" class="play-button" data-play><span class="play-mark" aria-hidden="true">▶</span> Film ansehen</button></div><div class="film-meta"><span>{e(p["title"])}</span><a href="{target}" target="_blank" rel="noopener noreferrer">Auf YouTube ↗</a></div><p class="privacy-note">YouTube wird erst beim Klick auf „Film ansehen“ geladen.</p>'
        templates.append(f'<template id="film-{i}">{player}{note}{bts}{award_html}</template>')
    first=D['projects'][0]
    return f'''<h1 class="sr-only">Filmportfolio – Nick Drescher</h1>
    <div class="gallery-shell" id="gallery">
      <div class="track" id="track" tabindex="0" aria-label="Projektgalerie. Projekt anklicken oder mit Pfeiltasten auswählen.">{''.join(cards)}</div>
      <div class="gallery-bottom"><div class="current-work" aria-live="polite"><h2 id="work-title">{e(first['name'])}</h2><div id="work-details">{e(first['category'])} / {first['year']}</div></div><div class="controls"><span id="position">01 / {n:02}</span><button id="prev" type="button" aria-label="Vorheriges Projekt">←</button><button id="next" type="button" aria-label="Nächstes Projekt">→</button></div></div>
    </div>{''.join(templates)}'''

page('','Portfolio',board(),True)
page('projects','Portfolio',board(),True)
page('contact','Kontakt',info.replace('id="info-title"','id="contact-title"'))
# Keep old direct gallery links usable, without adding them to the new navigation.
for k,title,paths in [('photo','Fotografie',D['photo']+[D['portrait']]),('bts','Behind the Scenes',D['bts'])]:
    page(k,title,'<h1 class="page-title">'+title+'</h1><div class="bts-grid archive-grid">'+''.join(f'<button type="button" class="bts-image" data-image aria-label="Bild {i+1} vergrößern">{img(p,title)}</button>' for i,p in enumerate(paths))+'</div>')
for k in L:page(k,k.capitalize(),L[k])
images=sorted(str(p.relative_to(R)) for p in (R/'assets/images').glob('*') if p.is_file())
(R/'assets/image-list.js').write_text('window.PORTFOLIO_IMAGES = '+json.dumps(images)+';')
