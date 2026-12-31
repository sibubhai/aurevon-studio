"""Manual story parsing, extracted from AUREVON Offline Studio."""
import uuid, re, hashlib, json

def key(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True).encode()).hexdigest()

def require(ok, msg):
    if not ok:
        raise ValueError(msg)

REG=dict(environment='city village house bedroom kitchen hospital supermarket office school highway airport railway forest mountain farm desert ocean island shelter laboratory factory settlement abandoned station planet solar blackhole Earth'.split(),
 action='walk run sit sleep rise look search drive eat drink carry open phone operate interact reach stand diagram'.split(),
 emotion='neutral happy sad fear anger surprise confusion exhaustion pain curiosity loneliness determination'.split(),
 prop='none phone book coffee coin wrench clipboard flask magnifier scroll briefcase pitchfork bottle can radio lantern seedling key photo apple clock map basket'.split(),
 weather='clear rain snow fog dust'.split(),light='dawn day sunset night blackout'.split(),camera='track push pull pan macro'.split(),
 sfx='room steps wind traffic water motor space storm power bell'.split(),transition=['fade','match','dissolve'])
def beat(text,i,env='city',action='walk',prop='none',emotion='neutral',actors=None):
    return dict(id=uuid.uuid4().hex[:10],text=text,seconds=round(min(11,max(2,len(text.split())/2.25)),2),environment=env,action=action,prop=prop,emotion=emotion,actors=([] if env in ['Earth','ocean','solar','blackhole'] else ['lead']) if actors is None else actors,extras=0,layout=i%7,decay=0,vegetation=0,weather='clear',light='day',camera=REG['camera'][i%5],sfx='steps' if action in ('walk','run') else 'motor' if action=='drive' else 'space' if env in ('solar','Earth','blackhole') else 'water' if env=='ocean' else 'room',transition=REG['transition'][i%3],chapter='Chapter '+str(i//10+1))
def phrase_chunks(words,balanced):
    """Preserve every word. Prefer clause boundaries near an even split."""
    start=0
    while len(words)-start>20:
        remaining=len(words)-start
        parts=(remaining+19)//20
        cut=start+20
        if balanced:
            ideal=start+round(remaining/parts)
            low=max(start+5,len(words)-20*(parts-1),ideal-4)
            high=min(start+20,ideal+4,len(words)-5*(parts-1))
            cut=min(range(low,high+1),key=lambda i:(
                not words[i-1].endswith((',',':',';','—','।','?','!')),abs(i-ideal)))
        yield words[start:cut]
        start=cut
    if words[start:]:yield words[start:]

def manual(script,*,balanced=False):
    lines=[x.strip() for x in re.split(r'\n+|(?<=[.!?।])\s+',script.strip()) if x.strip()]
    require(lines,'Enter a script')
    out=[]
    for line in lines:
        words=line.split()
        for chunk in phrase_chunks(words,balanced):
            t=' '.join(chunk);lower=t.lower()
            def choose(opts,fallback):return next((x for x in opts if re.search(r'\b'+re.escape(x.lower())+r'\b',lower)),fallback)
            env=choose(REG['environment'],'city')
            act=choose(REG['action'],'look');prop=choose(REG['prop'],'none')
            if env in ('Earth','ocean'):act='look';prop='none'
            b=beat(t,len(out),env,act,prop)
            b['review']='Manual draft. Confirm objects and location.'
            if not choose(REG['environment'],''):b['review']+=' Location unmatched, city placeholder.'
            if prop=='none' and re.search(r'\b(holding|carrying|holds|carries|grabs|picks up)\b',lower):b['review']+=' Unmatched object, select a supported prop.'
            out.append(b)
    return out
