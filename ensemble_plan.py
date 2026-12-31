"""Per-film identities with scene-specific blocking, actions and props."""
import hashlib
import json
import random
import re

MODES=('Science','History','Stickman')
STORY_STYLES=dict(Science='Science',History='History',Stickman='Stickman',
                  Village='Stickman',Mystery='Stickman',Shorts='Stickman',Cinema='Stickman')
COLORS=('#df6747','#307eac','#efb442','#27877b','#9a578c','#5361a4','#ba4e64','#718945')
# Setting, then three roles with independently directed acting and hand props.
SETS={
 'fort':('desert','Guard helmet signal shield','Scout wrap point none','Courier cap carry scroll'),
 'court':('settlement','Ruler crown explain none','Scribe bun record scroll','Envoy wrap carry map'),
 'field':('mountain','Commander helmet signal shield','Scout wrap point none','Strategist cap record map'),
 'trade':('settlement','Merchant wrap explain none','Buyer hat carry book','Clerk bun record scroll'),
 'harbor':('island','Navigator hat measure telescope','Lookout wrap signal none','Cartographer cap record map'),
 'archive':('house','Archivist glasses record book','Messenger wrap carry scroll','Historian bun point none'),
 'relay':('station','Engineer headset operate radio','Director glasses point none','Analyst bun record book'),
 'optics':('laboratory','Optician glasses explain none','Student quiff observe none','Technician bun measure flask'),
 'orbit':('solar','Astronomer cap observe none','Physicist glasses point none','Recorder bun record book'),
 'energy':('factory','Electrician helmet operate none','Researcher glasses measure clock','Instructor cap explain none'),
 'nature':('forest','Naturalist hat point none','Botanist bun measure flask','Observer cap record book'),
 'distance':('highway','Timekeeper headset measure clock','Runner cap walk none','Coach quiff signal none'),
 'workshop':('laboratory','Inventor glasses explain none','Mechanic cap operate none','Tester bun record book'),
 'expedition':('mountain','Guide hat point none','Surveyor hood carry map','Observer cap measure telescope'),
 'street':('city','Reporter bun record book','Witness quiff react none','Guide cap explain none'),
}
WORDS=(
 ('relay',r'television|broadcast|mission control|receiver|transmitter|signal|antenna|radio|प्रसारण|सिग्नल'),
 ('harbor',r'boats?|ships?|fleet|ports?|docks?|coast|ocean|harbou?r|sailors?|समुद्र|बंदरगाह|जहाज'),
 ('field',r'arm(?:y|ies)|war|battles?|troops?|fight|soldiers?|invasion|सेना|युद्ध|लड़ाई'),
 ('fort',r'forts?|fortress|castle|walls?|gates?|siege|ramparts?|किला|किले|द्वार|गढ़'),
 ('court',r'courts?|crowns?|kings?|queens?|palace|throne|empire|royal|emperor|राजा|दरबार|रानी|सम्राट|महल'),
 ('trade',r'markets?|coins?|trade|traders?|merchants?|silk|caravan|बाजार|बाज़ार|व्यापार'),
 ('archive',r'manuscripts?|treaty|decree|records|writings?|letters?|archives?|scrolls?|texts?|संधि|अभिलेख'),
 ('orbit',r'moon|orbit\w*|sun|gravity|planets?|solar|space|earth|stars?|चंद्रमा|चाँद|पृथ्वी|ग्रह|गुरुत्वाकर्षण'),
 ('optics',r'colou?rs?|light|rays?|prism|lens|blue|red|reflection|rainbow|sky|sunset|प्रकाश|रोशनी|आसमान|सूरज'),
 ('energy',r'power|electric\w*|energ\w*|circuits?|motors?|battery|current|windmill|lightning|thunder|बिजली|ऊर्जा'),
 ('distance',r'speeds?|velocity|distances?|races?|runs?|running|roads?|tracks?|trains?|walking|walks?|दूरी|गति|दौड़'),
 ('nature',r'trees?|forest|farms?|leaves|crops?|plants?|photosynthesis|flowers?|seeds?|जंगल|पौध\w*|पेड़|खेत'),
 ('expedition',r'mountains?|desert|hills?|trek|summit|expedition|पहाड़|पर्वत|रेगिस्तान'),
 ('workshop',r'machine\w*|lab\w*|experiments?|chemistry|atoms?|science|inventions?|tools?|प्रयोग|विज्ञान'),
 ('street',r'crowd|people|town|city|cities|streets?|traffic|शहर|सड़क'),
)

def _id(*parts):
    return hashlib.sha256(json.dumps(parts,sort_keys=True,ensure_ascii=False).encode()).hexdigest()

def _detect(line):
    for setting,pattern in WORDS:
        if re.search(r'(?<![a-z])(?:'+pattern+r')(?![a-z])',line,re.I):return setting

APPEARANCE=('id','variant','role','accent','hat','build')
TEAMS={
    'Science':('Researcher','Observer','Technician','Analyst'),
    'Stickman':('Guide','Student','Tester','Reporter'),
    'History':('Historian','Archivist','Curator','Scholar')
}
PERIOD={
    'court':('Ruler crown explain none','Courier wrap observe scroll','Minister bun record book'),
    'fort':('Guard helmet signal shield','Courier wrap explain scroll','Sentry cap point none'),
    'trade':('Merchant hat explain none','Courier wrap carry map','Clerk bun record scroll'),
    'field':('Commander helmet signal shield','Courier wrap carry map','Scout cap point none'),
    'harbor':('Navigator hat measure telescope','Courier wrap carry scroll','Lookout cap signal none'),
    'archive':('Scribe bun record book','Courier wrap carry scroll','Chronicler glasses point none'),
}

def _identity(seed,role,hat,color):
    # No beat, frame, pose or setting in this key. A scene edit cannot recast a returning role.
    tag=_id(seed,role)
    rng=random.Random(tag)
    palette=random.Random(_id('costume',seed)).sample(COLORS,len(COLORS))
    return dict(id='P'+tag[:16],role=role,accent=palette[color%len(palette)],hat=hat,
                build=round(.91+.18*rng.random(),3),variant=int(tag[:8],16))

def _cast(seed,index,setting,genre='Science',text=''):
    count=2+((int(_id(seed)[:6],16)+index)%2)
    if genre=='History' and setting in PERIOD:
        choices=[entry.split() for entry in PERIOD[setting]]
        if setting=='court' or (setting=='fort' and re.search(r'guards|two|दो|पहरेदार',text,re.I)):
            count=3
        choices=choices[:count]
        if index%2:choices.reverse()
        # A messenger travels between locations while the setting's other roles change.
        colors={'Courier':0,'Ruler':1,'Minister':2,'Guard':3,'Sentry':4,'Chronicler':5,
                'Commander':6,'Scout':7,'Merchant':2,'Clerk':5,'Navigator':1,'Lookout':7,'Scribe':4}
        return [dict(_identity(seed,role,hat,colors[role]),action=action,prop=prop)
                for role,hat,action,prop in choices]
    roles=TEAMS[genre]
    hats=random.Random(_id(seed,'hats')).sample(
        ['glasses','cap','bun','quiff','hat','hood'] if genre!='History' else
        ['glasses','cap','bun','hat','wrap'],4)
    # Keep a stable anchor, vary partners, featured speaker and left/right position.
    slots=[0,1+index%3,1+(index+1)%3][:count]
    if index%2:slots.reverse()
    actions=[s.split()[2:] for s in SETS[setting][1:]]
    if count==2 and index%3==2:actions[1]=actions[2]
    return [dict(_identity(seed,roles[slot],hats[slot],slot),action=act,prop=prop)
            for slot,(act,prop) in zip(slots,actions)]

def science_cast(plan,beat,index):
    """The measured Hindi producer keeps its own unmodified speech identity."""
    key=beat['visual_id']
    if key in ('storm_flash_reveal','distant_thunder_delay'):
        setting='street'
    elif key in ('lightning_heats_air','light_sound_race'):
        setting='energy' if key=='lightning_heats_air' else 'distance'
    elif key.endswith('_reveal') or key.endswith('_reaches_observer'):
        setting='expedition' if key.startswith(('sunset','warm')) else 'nature'
    else:
        setting='optics' if key!='atmosphere_path_compare' else 'orbit'
    seed=_id('HindiV2',plan.get('project_id') or plan['plan_sha256'])
    people=_cast(seed,index,setting)
    # Sky and lightning scenes are observations, never direct solar viewing.
    for person in people:
        if person['prop'] in ('telescope','flask') or person['action']=='walk':
            person.update(action='observe',prop='none')
    if key=='distant_thunder_delay':people[0].update(action='react',prop='none')
    return people

def source_script(d):
    """Explicit ordered notes, with references excluded from speech."""
    raw=d.get('notes','')
    facts=[];references=[]
    for line in raw.splitlines():
        line=' '.join(line.split())
        if not line:continue
        if re.fullmatch(r'https://[^\s]+',line):
            references.append(line)
            continue
        if re.search(r'https?://|[<>]',line):
            raise ValueError('Keep source links on separate lines. Use plain spoken text.')
        line=re.sub(r'^(?:[-*•]|\d{1,2}[.)])\s+','',line)
        if d['language']=='hi' and (not re.search('[अ-ह]',line) or re.search('[a-zA-Z]',line)):
            raise ValueError('Write all Hindi source lines in Devanagari.')
        if d['language']=='en' and (re.search('[\u0900-\u097f]',line) or not re.search('[a-zA-Z]',line)):
            raise ValueError('Use English source lines for English narration.')
        facts.append(line)
    if len(facts)<3:raise ValueError('Provide at least three checked lines in spoken order.')
    return dict(d,script='\n'.join(facts),script_source=dict(kind='owner_lines',references=references,
                notes_hash=_id(raw),automatically_fact_checked=False))

def direct_inserts(rows):
    """Remember the last object in a light demonstration across short reaction lines."""
    subject=None
    last_light=-10
    distance=150
    for index,row in enumerate(rows):
        text=row['text'].casefold()
        lamp=re.search(r'\b(lamp|torch|lantern|light source|flashlight)\b|दीपक|लालटेन|टॉर्च',text)
        shadow=re.search(r'\bshadows?\b|परछाई|छाया',text)
        if lamp and re.search(r'\bcoins?\b|सिक्क',text):
            subject='coin'
        elif lamp and re.search(r'\b(toy|doll|figurine|wooden soldier)\b|खिलौ|गुड़िया',text):
            subject='toy'
        elif index-last_light>2:
            subject=None
            distance=150
        if lamp or shadow:
            last_light=index
            if subject:
                end=distance
                if re.search(r'\b(toward|towards|closer|nearer|grows?|rose|climbed|larger|bigger|giant)\b|पास|बड़ा|बढ़',text):end=52
                if re.search(r'\b(away|further|farther|shrinks?|shrank|smaller)\b|दूर|छोटा',text):end=195
                row['storyInsert']=dict(subject=subject,start=distance,end=end)
                distance=end
        if re.search(r'\bspears?\b|भाले|भाला',text):
            if re.search(r'drop|fell|fall|गिर',text):row['storyInsert']=dict(subject='spears',start=0,end=1)
            if re.search(r'pick|lift|raise|उठा',text):row['storyInsert']=dict(subject='spears',start=1,end=0)

def direct(d):
    """Use the Studio shot schema. Never change the spoken words or fetch an image."""
    from core import manual,key
    seed=d['ensemble_id']
    genre=d['genre']
    if genre not in MODES:raise ValueError('Select Science, History or Stickman')
    cast={}
    rows=manual(d['script'],balanced=True)
    from topic_director import directed
    direction=directed(d)
    if direction and [r['text'] for r in rows]!=[r['text'] for r in direction]:
        raise ValueError('Storyboard does not match the offline narration')
    defaults={'Science':'workshop','History':'archive','Stickman':'street'}
    style=d.get('story_style')
    previous=_detect(d['topic']) or {'Village':'nature','Mystery':'archive','Cinema':'expedition'}.get(style,defaults[genre])
    shadows=genre in ('Science','Stickman') and re.search(r'\bshadows?\b|छाया|परछाई',d['topic'],re.I) and re.search(
        r'\blamp\b|\btorch\b|\bflashlight\b|\blight source\b|टॉर्च|दीपक|लैंप',d['topic'],re.I)
    if direction:shadows=direction[0]['study']['kind']=='shadow'
    lamp=-236
    for i,row in enumerate(rows):
        text=row['text']
        setting=_detect(text) or previous
        if style=='Village' and setting in ('street','field','archive'):setting='nature'
        if style=='Mystery' and setting=='street':setting='archive'
        if shadows:setting='optics'
        if direction:setting=direction[i]['setting']
        # Period streets and roads must not inherit modern cars.
        if genre=='History' and setting=='street' and previous in ('court','field','fort','archive','trade'):
            setting='trade'
        previous=setting
        tag=_id(seed,i,text,setting)
        people=_cast(seed,i,setting,genre,text)
        if style in ('Village','Mystery'):
            roles=('Farmer','Neighbor','Trader') if style=='Village' else ('Detective','Witness','Archivist')
            hats=('wrap','bun','hat') if style=='Village' else ('hat','hood','glasses')
            slots=[0,1+i%2]+([2-i%2] if len(people)==3 else [])
            if i%2:slots.reverse()
            acts=[('explain','none'),('observe','none'),('carry','book')] if style=='Village' else [
                ('measure','clock'),('react','none'),('record','book')]
            people=[dict(_identity(seed,roles[k],hats[k],k),action=acts[k][0],prop=acts[k][1]) for k in slots]
        if direction:
            row['study']=direction[i]['study']
            if row['study']['kind'] in ('mirror','motion','shadow'):
                actions=[('point','none'),('observe','none'),('record','book')]
                if row['study']['show'] in ('line','normal','measure','blue','gold','equal','baseline'):
                    actions=[('measure','clock' if setting=='distance' else 'none'),('record','book'),('point','none')]
                if row['study']['show'] in ('turn','race','gap','trace','move','return'):
                    actions=[('operate','none'),('react','none'),('signal','none')]
                for member,(act,item) in zip(people,actions):
                    member.update(action=act,prop=item)
        keys=[]
        for j,person in enumerate(people):
            token=person['id']
            person['id']='C'+key(token)[:10]
            slot=next((slot for slot,m in cast.items() if m['seed']==token),
                      'lead' if not cast else person['role'].lower())
            if slot not in cast:
                cast[slot]=dict({k:person[k] for k in APPEARANCE},seed=token,name=person['role'],
                                description=person['role'],height=1,age='adult',locked=False,
                                look=dict(top=person['accent'],hat=person['hat']))
            keys.append(slot)
        env=SETS[setting][0]
        lighting='night' if re.search('night|midnight|रात',text,re.I) else (
            'sunset' if re.search('sunset|dusk|सूर्यास्त',text,re.I) else 'day')
        row.update(id=tag[:12],actors=keys,extras=0,environment=env,prop='none',
                   action='interact',emotion='curiosity',light=lighting,layout=int(tag[:5],16)%7,
                   illustrated_v1=True,render_theme=genre.lower(),ensembleSet=setting,ensemble=people,
                   camera=('push','track','pan','pull')[i%4],transition='match',
                   sfx={'relay':'power','energy':'power','harbor':'water','field':'wind',
                        'distance':'steps','orbit':'space','nature':'wind','expedition':'wind',
                        'street':'traffic'}.get(setting,'room'),
                   review=' / '.join(person['role']+' '+person['action'] for person in people))
        if re.search('storm|lightning|thunder|तूफान|बिजली चमक',text,re.I):
            row.update(weather='rain',light='night',sfx='storm')
        if style=='Mystery':row.update(light='night',sfx='wind' if row['sfx']=='room' else row['sfx'])
        if style=='Village':row.update(sfx='wind' if row['sfx']=='traffic' else row['sfx'])
        if direction:
            row['camera']=('pull','track','push','pan','push','track','pan','pull')[i]
            if setting=='distance':row['sfx']='room'
        if shadows and direction:
            row.update(opticalStudy=dict(kind='point_shadow',start=row['study']['start'],
                                         end=row['study']['end']),light='night')
        elif shadows:
            to=lamp
            if re.search(r'\b(closer|nearer|toward|towards|grows|bigger|larger)\b|पास|नज़दीक|बड़ी|बढ़',text,re.I):to=-86
            if re.search(r'\b(away|farther|further|back|smaller|shrinks)\b|दूर|पीछे|छोटी|घट',text,re.I):to=-236
            row.update(opticalStudy=dict(kind='point_shadow',start=lamp,end=to),light='night')
            lamp=to
    if style:direct_inserts(rows)
    d.update(cast=cast,scenes=rows,casting_study=rows[0])
    return d

def validate_groups(d):
    if d.get('genre') not in MODES or not isinstance(d.get('ensemble_id'),str) or not d['ensemble_id']:
        raise ValueError('Invalid illustrated production identity')
    if (d.get('script_source',{}).get('kind')=='offline_topic_v1'
            or any('study' in row for row in d['scenes'])):
        from topic_director import compile_topic
        verified=compile_topic(d)
        if (not verified or verified['script']!=d['script'] or verified['source']!=d.get('script_source')
                or len(verified['beats'])!=len(d['scenes']) or any(
                row.get('study')!=beat['study'] or row.get('ensembleSet')!=beat['setting']
                or (beat['study']['kind']=='shadow' and row.get('opticalStudy')!=dict(
                    kind='point_shadow',start=beat['study']['start'],end=beat['study']['end']))
                or row['text']!=beat['text'] for row,beat in zip(d['scenes'],verified['beats']))):
            raise ValueError('The topic, diagram and spoken lines differ. Rebuild the illustrated storyboard.')
    for row in d['scenes']:
        used=set()
        people=row.get('ensemble',[])
        if (not 2<=len(people)<=3 or len(people)!=len(row['actors']) or row['extras']!=0
            or row.get('ensembleSet') not in SETS or row.get('render_theme')!=d['genre'].lower()
            or row['environment'] in ('Earth','ocean') or row.get('illustrated_v1') is not True):
            raise ValueError('Rebuild this shot with two or three distinct illustrated actors')
        for actor,slot in zip(people,row['actors']):
            member=d['cast'][slot]
            if member['id'] in used or not all(member.get(k)==actor.get(k) for k in APPEARANCE):
                raise ValueError('Changed or repeated actor. Rebuild the illustrated storyboard.')
            used.add(member['id'])
