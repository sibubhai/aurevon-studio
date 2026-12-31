"""Offline topic rules for short illustrated films. No sockets or inference.

Only exact, supported intents are admitted. Never paraphrase or replace supplied
material. The normal Studio director handles other topics.
"""
import re

MIRROR_REF='https://www.physicsclassroom.com/getattachment/Physics-Video-Tutorial/Reflection-and-Mirrors/Law-of-Reflection/Lecture-Notes/LessonNotes.pdf?lang=en-US'
TRADE_REF='https://www.unesco.org/en/silk-roads/about-silk-roads'
HI=('शून्य एक दो तीन चार पाँच छह सात आठ नौ दस ग्यारह बारह तेरह चौदह पंद्रह सोलह सत्रह अठारह उन्नीस '
    'बीस इक्कीस बाईस तेईस चौबीस पच्चीस छब्बीस सत्ताईस अट्ठाईस उनतीस तीस इकतीस बत्तीस तैंतीस चौंतीस पैंतीस '
    'छत्तीस सैंतीस अड़तीस उनतालीस चालीस इकतालीस बयालीस तैंतालीस चवालीस पैंतालीस छियालीस सैंतालीस अड़तालीस उनचास '
    'पचास इक्यावन बावन तिरपन चौवन पचपन छप्पन सत्तावन अट्ठावन उनसठ साठ').split()
EN='zero one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen'.split()

def number(n,hi):
    if hi:return HI[n]
    if n<20:return EN[n]
    return ('','','twenty','thirty','forty','fifty','sixty')[n//10]+(' '+EN[n%10] if n%10 else '')

def reflect(angle,hi):
    second=angle+15 if angle<=45 else angle-15
    a,b=number(angle,hi),number(second,hi)
    yield 'optics','आईने पर रोशनी डालो तो किरण किस तरफ जाएगी?', 'Where will the beam go when it hits this mirror?',dict(start=angle,end=angle,show='question')
    yield 'optics','पहले उस जगह को देखो जहाँ किरण टकराती है।','Find the spot where light hits the mirror.',dict(start=angle,end=angle,show='incoming')
    yield 'optics','यहाँ आईने से सीधी ऊपर जाती लकीर खींचो।','Draw a line perpendicular to the mirror at that spot.',dict(start=angle,end=angle,show='normal')
    yield 'optics',f'इस लकीर से आती किरण का कोण {a} डिग्री है।',f'The incoming ray is {a} degrees from this line.',dict(start=angle,end=angle,show='measure')
    yield 'optics',f'लौटती किरण भी दूसरी तरफ {a} डिग्री बनाती है।',f'It reflects at {a} degrees on the other side.',dict(start=angle,end=angle,show='both')
    yield 'optics',f'अब पहली किरण का कोण बदलकर {b} डिग्री कर दो।',f'Now change the incoming angle to {b} degrees.',dict(start=angle,end=second,show='turn')
    yield 'optics',f'देखा, दूसरा कोण भी {b} डिग्री हो गया।',f'The other angle has moved to {b} degrees too.',dict(start=second,end=second,show='both')
    yield 'optics','बस एक कोण मापकर दूसरी किरण की दिशा पता चलती है।','One measurement predicts where the light will go.',dict(start=second,end=second,show='trace')

def race(x,y,t,hi):
    a,b,d,left,right,gap=[number(n,hi) for n in (x,y,t,x*t,y*t,abs(x-y)*t)]
    data=dict(blue=x,gold=y,seconds=t)
    winner=('नीली' if x>y else 'पीली') if hi else ('blue' if x>y else 'yellow')
    yield 'distance',f'{d} सेकंड में कौन सी गाड़ी आगे होगी?',f'Which cart will lead after {d} seconds?',dict(data,show='start')
    yield 'distance','दोनों गाड़ियाँ एक ही रेखा से साथ चलेंगी।','Both carts start together at the same line.',dict(data,show='line')
    yield 'distance',f'नीली गाड़ी हर सेकंड {a} मीटर चलती है।',f'The blue cart travels {a} metres every second.',dict(data,show='blue')
    yield 'distance',f'पीली गाड़ी हर सेकंड {b} मीटर चलती है।',f'The yellow cart covers {b} metres each second.',dict(data,show='gold')
    yield 'distance','दोनों की चाल एक जैसी नहीं है मगर समय बराबर है।','Their speeds are different, but the clock runs equally for both.',dict(data,show='race')
    yield 'distance',f'{d} सेकंड बाद नीली गाड़ी {left} मीटर तय कर चुकी है।',f'After {d} seconds the blue cart has travelled {left} metres.',dict(data,show='left')
    yield 'distance',f'उतने ही समय में पीली गाड़ी ने {right} मीटर तय किए।',f'In that same time the yellow cart has travelled {right} metres.',dict(data,show='right')
    yield 'distance',f'इसलिए {winner} गाड़ी पूरे {gap} मीटर आगे है।',f'That puts the {winner} cart {gap} metres ahead.',dict(data,show='gap')

def network(focus):
    yield 'archive','रेशम मार्ग को एक सड़क समझना आसान है।','What if the Silk Road was more than one road?',dict(show='map')
    yield 'trade','असल में कई रास्ते अलग अलग बाज़ारों को जोड़ते थे।','Many routes linked markets across Asia and beyond.',dict(show='hubs')
    land=[('trade','किसी बाज़ार में रेशम एक व्यापारी से दूसरा खरीदता था।','In a market, a merchant might buy silk from another trader.',dict(show='cloth')),
          ('fort','फिर एक कारवाँ उस कपड़े को अगले शहर तक ले जाता।','A caravan could carry that same fabric to another city.',dict(show='land'))]
    sea=[('harbor','समुद्र के रास्ते भी इस जाल का हिस्सा थे।','Sea routes were part of the network too.',dict(show='sea')),
         ('harbor','बंदरगाहों के बीच जहाज़ मसाले लेकर भी चलते थे।','Ships carried spices between ports along these routes.',dict(show='spice'))]
    yield from (sea+land if focus=='sea' else land+sea)
    yield 'archive','इन मुलाकातों में लोग एक दूसरे के हुनर भी सीखते थे।','When people met, they could learn skills from one another.',dict(show='ideas')
    yield 'trade','इस तरह सामान के साथ नए विचार भी दूर तक पहुँचे।','Those connections carried ideas far beyond a single market.',dict(show='network')

def projection(factor):
    # Similar triangles. The card-to-wall distance stays fixed at one unit.
    # All authored poses use the same coordinates as the illustration.
    near=-224/(factor-1)
    name=number(factor,False)
    hindi='तीन' if factor==3 else 'चार'
    poses=[
        ('question','कार्ड हिले बिना उसकी परछाई कितनी बड़ी हो सकती है?',
         'How large can a shadow grow without moving the card?',-224),
        ('setup','दीवार और छोटे प्रकाश स्रोत के बीच एक कार्ड रखिए।',
         'Place a card between a tiny light and a wall.',-224),
        ('equal','अभी कार्ड के दोनों तरफ़ की दूरियाँ बराबर हैं।',
         'The card sits exactly halfway between the two.',-224),
        ('baseline','दीवार पर परछाई की ऊँचाई कार्ड की दोगुनी है।',
         'The shadow on the wall is twice the card’s height.',-224),
        ('move','अब सिर्फ़ रोशनी को कार्ड के करीब लाते हैं।',
         'Now bring only the light closer to the card.',near),
        ('trace','दोनों किनारों से गुज़रती किरणों के बीच फ़ासला बढ़ गया।',
         'Rays past opposite edges now strike the wall farther apart.',near),
        ('measure',f'अब परछाई की ऊँचाई कार्ड की {hindi} गुनी है।',
         f'The shadow now stands {name} times as tall as the card.',near),
        ('return','रोशनी पीछे ले जाते ही परछाई फिर छोटी हो जाती है।',
         'Slide the light back and watch the shadow shrink again.',-224)]
    previous=-224
    for show,hi,en,end in poses:
        yield 'optics',hi,en,dict(show=show,start=previous,end=end)
        previous=end

def compile_topic(d):
    if d.get('notes','').strip() or not 30<=d['duration']<=40:return None
    text=' '.join(d['topic'].casefold().strip(' ?।!').split())
    text=re.sub(r'^(?:explain |show |समझाओ )','',text)
    hi=d['language']=='hi'
    optical=re.fullmatch(r'(?:the law of reflection|law of reflection|reflection of light(?: in a plane mirror)?|(?:plane )?mirror reflection|how does (?:a (?:flat |plane )?mirror reflect light|light reflect (?:off|from) a (?:flat |plane )?mirror)|प्रकाश का परावर्तन|परावर्तन का नियम|आईने में परावर्तन|आईने में रोशनी कैसे लौटती है)(?: (?:at )?(\d{1,2})\s*(?:°|degrees?|डिग्री)(?: from the normal)?)?',text)
    carts=re.fullmatch(r'(?:(?:compare |cart race |speed |गति )?)([2-9]|10)\s*(?:m/s|मीटर प्रति सेकंड)?\s*(?:vs\.?|and|और)\s*([2-9]|10)\s*(?:m/s|मीटर प्रति सेकंड)\s*(?:for |over |तक )?([3-6])\s*(?:s|seconds?|सेकंड)(?: के लिए)?',text)
    trade=re.fullmatch(r'(?:the )?(?:(maritime|overland|समुद्री|स्थलीय) )?(?:silk roads?|silk routes?|रेशम मार्ग|सिल्क रोड)(?: trade| का व्यापार| का इतिहास| history)?',text)
    shadow=re.fullmatch(r'(?:(?:how (?:does |do )?(?:a |the )?)?(?:lamp distance affects? shadow size|moving (?:a |the )?lamp changes? (?:a |the )?shadow(?: size)?|(?:lamp|torch|point light) (?:and )?shadow(?: size)?|shadow size)|why (?:does |do )?(?:a |the )?shadows? grow (?:when|as) (?:the |a )?(?:lamp|light) (?:moves|gets) closer|टॉर्च और परछाई|परछाई का आकार|छाया का आकार|रोशनी पास लाने से परछाई बड़ी क्यों होती है)(?: ([34३४])\s*(?:x|×|times|गुना))?',text)
    if shadow and d['genre'] in ('Science','Stickman'):
        kind,rows,refs='shadow',projection(int(shadow[1] or 3)),[]
    elif optical and d['genre'] in ('Science','Stickman'):
        angle=int(optical[1] or 35)
        if not 15<=angle<=60:return None
        kind,rows,refs='mirror',reflect(angle,hi),[MIRROR_REF]
    elif carts and d['genre'] in ('Science','Stickman'):
        x,y,t=map(int,carts.groups())
        if x==y:return None
        kind,rows,refs='motion',race(x,y,t,hi),[]
    elif trade and d['genre']=='History':
        focus='sea' if trade[1] in ('maritime','समुद्री') else 'land'
        kind,rows,refs='trade',network(focus),[TRADE_REF]
    else:return None
    beats=[dict(setting=setting,text=hind if hi else eng,study=dict(data,kind=kind,language=d['language'],portrait=d['portrait']))
           for setting,hind,eng,data in rows]
    return dict(beats=beats,script='\n'.join(b['text'] for b in beats),
                source=dict(kind='offline_topic_v1',references=refs,subject=kind,
                            method={'motion':'constant speed times elapsed seconds',
                                    'shadow':'point source, parallel planes, height ratio = 1 + wall gap / lamp gap'}.get(kind,'reviewed reference'),
                            automatically_fact_checked=False))

def prepare(d):
    if d.get('script'):return False
    result=compile_topic(d)
    if not result:return False
    d.update(script=result['script'],script_source=result['source'])
    return True

def directed(d):
    if d.get('script_source',{}).get('kind')!='offline_topic_v1':return []
    result=compile_topic(d)
    if not result or result['script']!=d['script']:
        d.pop('script_source',None)
        return []
    d['script_source']=result['source']
    return result['beats']
