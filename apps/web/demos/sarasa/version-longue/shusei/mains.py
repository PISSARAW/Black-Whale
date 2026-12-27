"""Études de prise. Dessins vectoriels indépendants du décor et du rendu Three.js."""
def svg(n):
    left={1096:(-158,35),1105:(-29,20),1109:(-6,5),1111:(0,0),1112:(0,0),1116:(0,0),1119:(0,0),
          1727:(-172,71),1734:(-37,33),1742:(-5,0),1745:(0,0),1754:(0,0),1760:(0,0)}
    right={1112:(116,12),1116:(151,45),1119:(237,74),1745:(120,9),1754:(154,64),1760:(252,95)}
    dx,dy=left.get(n,(0,0));rx,ry=right.get(n,(0,0))
    memory=n>=2023; now=n>=2053
    if memory:
        if now:dx=-400
        else:rx=400
    tilt={1096:-18,1105:-15,1109:-12,1111:-10,1112:-5,1116:9,1119:20,1727:8,1734:4,1742:1,1754:-14,1760:-26}.get(n,0)
    cx={1096:475,1105:425,1116:344,1119:288,1727:462,1754:333,1760:285}.get(n,400)
    out=['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 450" width="1600" height="900"><rect width="800" height="450" fill="#faf8f2"/>']
    scale=1.6 if memory else 1
    out.append(f'<g transform="translate({cx} {224 if not memory else 233}) rotate({tilt}) scale({scale}) translate(-400 -225)" stroke="#223343" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="#faf8f2">')
    def hand(x,y,flip,front):
        rot='translate(800 0) scale(-1 1)' if flip else ''
        out.append(f'<g transform="{rot} translate({-x if flip else x} {y})">')
        loose = (flip and x >= 90) or (not flip and x < -90)
        if loose:
            if not front:
                out.append("""<path d="M-400 311L130 245 Q155 237 175 208 L221 149 Q232 138 241 144 Q251 151 241 166 L213 210 L247 195 L307 173 Q321 170 325 179 Q329 190 316 196 L262 222 L320 206 Q337 202 339 213 Q342 224 327 228 L267 247 L311 239 Q326 237 326 249 Q326 258 312 261 L255 273 L287 272 Q302 272 301 282 Q300 292 289 293 L238 301 Q201 319 162 329 L-400 470"/>
                <path d="M209 211 Q191 228 198 257 M262 222 L240 227 M267 247L237 251 M255 273 L228 272 M160 246Q174 251 177 262 M177 306 Q209 302 226 288 M228 149L237 155 226 168 217 162Z M284 185L289 194 M296 216L299 225 M285 246L287 255" fill="none" stroke-width="1.7"/>""")
            out.append('</g>')
            return
        if not front:
            out.append('''<path d="M-400 282 L121 248 Q157 244 189 218 L226 177 Q237 162 251 158 L314 152 Q332 154 324 169 L277 186 L324 187 Q349 193 329 208 L284 219 L317 222 Q339 226 325 241 L287 252 L304 256 Q321 265 306 276 L265 293 Q241 315 216 321 L138 354 L-400 438"/>
            <path fill="none" stroke-width="1.6" d="M162 239 Q176 246 178 262 M170 244 L188 252 M235 199 Q246 191 268 189 M253 217 Q265 214 285 219 M257 243 L287 252 M258 260 Q267 268 266 283 M200 320 Q222 312 226 304"/>''')
        else:
            out.append('''<path d="M227 226 Q245 210 281 226 Q320 254 280 250 L252 244 Q240 261 223 263Z" fill="#bac5c7" stroke="none"/><path d="M180 248 Q194 222 209 215 L247 199 Q261 196 275 203 L291 216 Q300 222 295 232 Q290 241 279 239 L252 233 Q237 254 220 261 Q210 273 209 288" stroke-width="2.6"/>
            <path d="M266 207 Q260 213 262 221 L279 229 Q288 232 290 222 L289 219 Z M247 208 Q242 217 247 226 M227 240 L235 235 M183 262 Q191 250 202 250" stroke-width="1.45" fill="none"/>''')
        out.append('</g>')
    hand(dx,dy,False,False);hand(rx,ry,True,False)
    out.append('''<path d="M229 134 L569 134 L577 143 L577 323 L235 323 L223 312 Z" fill="#c6d0d4"/>
    <rect x="223" y="126" width="346" height="188" rx="6" fill="#e1e7e8"/>
    <path d="M236 144H556 M237 298H552 M242 276V201 M550 274V198 M570 313L577 323" stroke-width="1.3"/>
    <rect x="267" y="163" width="265" height="67" rx="4" fill="#c5d0d4"/>''')
    for x in (317,483):
        out.append(f'<circle cx="{x}" cy="196" r="26"/><circle cx="{x}" cy="196" r="16" stroke-dasharray="10 3" stroke-width="1.5"/>')
    out.append('<rect x="272" y="244" width="253" height="44" rx="2" fill="'+('#c1ded8' if now else '#f1d8a3' if memory else '#faf8f2')+'"/>')
    if now:out.append('<path d="M273 254H524M273 280H524 M458 260v14m6-14v14m5-14v14m8-14v14m4-14v14m9-14v14m4-14v14" stroke-width="2"/>')
    elif memory:out.append('<text x="298" y="277" font-family="Arial" font-weight="bold" font-size="29" stroke="none" fill="#253544">LESSON 20</text>')
    hand(dx,dy,False,True);hand(rx,ry,True,True)
    return ''.join(out)+'</g></svg>'
