
import React, { useEffect, useMemo, useState } from 'react';
import { createRoot } from 'react-dom/client';
import {
  Camera, Search, MapPin, BookOpen, MessageCircle,
  ArrowLeft, ExternalLink, Building2, AlertCircle,
  Sun, Moon, CalendarDays, Home, Layers, Heart,
  Menu, X, ChevronRight, ChevronDown, ArrowUpRight,
  GraduationCap, Compass, ShieldCheck, Clock,
  Upload, Coffee, PanelLeft, Bookmark, Bell, CalendarPlus
} from 'lucide-react';
import './index.css';

// Vite proxies locally; Vercel proxies deployed requests on the same origin.
const API = '';

const EVENT_URL = 'https://events.mtu.edu/';
const ROZSA_URL =
  'https://www.mtu.edu/rozsa/events-and-programs/calendar/';
const CAMPUS_MAP = 'https://map.mtu.edu/';

type Source = {
  title: string;
  url: string;
  checked_at?: string;
};

type Item = {
  id?: number;
  name?: string;
  room_number?: string;
  room_type?: string;
  notes?: string;
  title?: string;
  description?: string;
  start_time?: string;
  end_time?: string;
  source?: Source;
};

type Person = {name: string; title: string; office: string; phone?: string; interests?: string; email?: string; image_url?: string; profile_url?: string; source: Source};

type Dining = {id:string; name:string; building_ids:number[]; type:string; menu:string; source:string; note:string; hours?:string; image_url?:string; image_source?:string};
const DINING: Dining[] = [
  {
    "id": "wads",
    "name": "The Social House at Wadsworth Hall",
    "building_ids": [
      1017
    ],
    "type": "Dining hall",
    "menu": "https://dineoncampus.com/MTU",
    "source": "https://www.mtu.edu/residential-living/education/break/upcoming-break/",
    "note": "Check official dining site for current menus and hours.",
    "hours": "Thanksgiving: closed until Nov 29, 4:30 PM",
    "image_url": "/dining/wads.jpg",
    "image_source": "https://www.mtu.edu/residential-living/dining/images/socialhouse2025-square250.jpg"
  },
  {
    "id": "mcnair",
    "name": "The Eatery at McNair",
    "building_ids": [
      1018,
      1019
    ],
    "type": "Dining hall",
    "menu": "https://dineoncampus.com/MTU",
    "source": "https://www.mtu.edu/residential-living/education/break/upcoming-break/",
    "note": "Check official dining site for current menus and hours.",
    "hours": "Thanksgiving: closed until Nov 30, 7 AM",
    "image_url": "/dining/mcnair.jpg",
    "image_source": "https://www.mtu.edu/residential-living/dining/images/summerstudentbrand20250604126-banner1200.jpg"
  },
  {
    "id": "dhh",
    "name": "Food Hall at Douglass Houghton Hall",
    "building_ids": [
      1015
    ],
    "type": "Dining hall",
    "menu": "https://dineoncampus.com/MTU",
    "source": "https://www.mtu.edu/residential-living/education/break/upcoming-break/",
    "note": "Check official dining site for current menus and hours.",
    "hours": "Thanksgiving: closed until Nov 30, 7 AM",
    "image_url": "/dining/dhh-card.svg"
  },
  {
    "id": "campus",
    "name": "Campus Café",
    "building_ids": [
      1017
    ],
    "type": "Café",
    "menu": "https://dineoncampus.com/MTU",
    "source": "https://www.mtu.edu/residential-living/education/break/upcoming-break/",
    "note": "Check official dining site for current menus and hours.",
    "hours": "Thanksgiving: closed until Nov 29, 6 PM",
    "image_url": "/dining/campus-card.svg"
  },
  {
    "id": "library",
    "name": "Velodrome Coffee Company",
    "building_ids": [
      5
    ],
    "type": "Café",
    "menu": "https://dineoncampus.com/MTU",
    "source": "https://www.mtu.edu/library/about/hours/",
    "note": "Check official dining site for current menus and hours.",
    "hours": "Published regular hours: Mon–Thu 8 AM–10 PM; Fri 8 AM–6 PM; Sat 9 AM–5 PM; Sun 9 AM–8 PM. Holiday exceptions apply.",
    "image_url": "/dining/library-card.svg"
  },
  {
    "id": "mub",
    "name": "MUB Grill",
    "building_ids": [
      4
    ],
    "type": "Restaurant",
    "menu": "https://dineoncampus.com/MTU",
    "source": "https://www.mtu.edu/residential-living/education/break/upcoming-break/",
    "note": "Check official dining site for current menus and hours.",
    "hours": "Closed Nov 25–29; reopens Nov 30, 10 AM",
    "image_url": "/dining/mub-card.svg"
  },
  {
    "id": "huski",
    "name": "Huski Café",
    "building_ids": [
      1059
    ],
    "type": "Café",
    "menu": "https://dineoncampus.com/MTU",
    "source": "https://www.mtu.edu/it/accounts/huskycard/",
    "note": "Check official dining site for current menus and hours.",
    "image_url": "/dining/huski-card.svg"
  },
  {
    "id": "portage",
    "name": "Par & Grill",
    "building_ids": [
      1033,
      1060
    ],
    "type": "Restaurant",
    "menu": "https://dineoncampus.com/MTU",
    "source": "https://www.mtu.edu/faculty-handbook/faculty/chapter9/s9-6/962/index.html",
    "note": "Listed in MTU's faculty handbook; confirm current operation and hours.",
    "image_url": "/dining/portage-card.svg"
  },
  {
    "id": "sdc",
    "name": "Coaches Corner",
    "building_ids": [
      1012
    ],
    "type": "Concessions",
    "menu": "https://dineoncampus.com/MTU",
    "source": "https://www.mtu.edu/faculty-handbook/faculty/chapter9/s9-6/962/index.html",
    "note": "Listed in MTU's faculty handbook; confirm current operation and hours.",
    "image_url": "/dining/sdc-card.svg"
  }
];
type Building = {
  latitude?:number; longitude?:number;
  image_url?: string;
  image_source?: Source;
  people?: Person[];
  directory_sources?: Source[];
  id: number;
  name: string;
  abbreviation: string;
  category?: string;
  location_type?: string;
  aliases?: string[];
  description: string;
  address: string;
  map_url: string;
  campus_map_number?: number;
  source?: Source;
  labs?: Item[];
  departments?: Item[];
  offices?: Item[];
  rooms?: Item[];
  events?: Item[];
  classes?: Item[];
};

type LiveEvent = {
  title: string;
  location: string;
  start_time: string;
  url: string;
  source: string;
  image_url?: string;
  end_time?: string;
};

type EventsResponse = {
  events: LiveEvent[];
  status: 'live' | 'cached' | 'unavailable';
  building?: string;
};

type Prediction = {
  status: string;
  building_id: number | null;
  confidence?: string;
  evidence?: string;
  message?: string;
  provider?: string;
};

type Page =
  | 'Home'
  | 'Buildings'
  | 'Events'
  | 'Saved Buildings'
  | 'My Events'
  | 'Dining & Cafés'
  | 'Ask CampusLens';

type BuildingTab =
  | 'Overview'
  | 'Departments & offices'
  | 'Dining & Cafés'
  | 'Faculty & Staff'
  | 'Events'
  | 'Classes & rooms'
  | 'Location'
  | 'Ask CampusLens';

const CAMPUS_CATEGORIES = ['Academic & Research', 'Sports & Recreation', 'Student Housing', 'Administration & Services', 'Other Campus Locations'] as const;

const tabs: BuildingTab[] = [
  'Overview',
  'Departments & offices',
  'Dining & Cafés',
  'Faculty & Staff',
  'Events',
  'Classes & rooms',
  'Location',
  'Ask CampusLens'
];

async function request<T>(
  url: string,
  options?: RequestInit
): Promise<T> {
  const response = await fetch(`${API}${url}`, options);

  if (!response.ok) {
    let message = `Request failed (${response.status})`;

    try {
      const data = await response.json();

      if (typeof data.detail === 'string') {
        message = data.detail;
      }
    } catch {
      // Keep the HTTP error message.
    }

    if (response.status === 404 && url.startsWith('/api/')) {
      message = `API endpoint ${url} returned 404. Check the server-side CampusLens API proxy configuration.`;
    }
    throw new Error(message);
  }

  return response.json();
}

function SourceLink({ source }: { source?: Source }) {
  if (!source?.url) return null;

  return (
    <a
      className="source-link"
      href={source.url}
      target="_blank"
      rel="noopener noreferrer"
    >
      {source.title || 'Official source'}
      <ExternalLink size={13} />
    </a>
  );
}

function EventImage({ event, compact = false }: { event: LiveEvent; compact?: boolean }) {
  const [failed, setFailed] = useState(false);
  useEffect(()=>setFailed(false),[event.image_url]);
  return <div className={compact ? 'event-image compact' : 'event-image'}>
    {event.image_url && !failed
      ? <img src={event.image_url} alt={event.title} loading="lazy" decoding="async" onError={() => setFailed(true)} />
      : <CalendarDays size={compact ? 26 : 40} aria-label="Event image unavailable" />}
  </div>;
}

function ProfilePhoto({ url, name, person = false }: {url?: string; name: string; person?: boolean}) {
  const [failed, setFailed] = useState(false);
  return <div className={person ? 'person-photo' : 'profile-photo'}>{url && !failed ? <img src={url} alt={name} loading="lazy" onError={() => setFailed(true)} /> : person ? <GraduationCap size={30} /> : <span><Building2 size={32} /> Official photograph not available</span>}</div>;
}

function Thumb({building}: {building:Building}) { const [failed,setFailed]=useState(false); return <span className="tile-icon campus-thumb">{building.image_url && !failed ? <img src={building.image_url} alt={building.name} loading="lazy" onError={()=>setFailed(true)}/> : <Building2 size={20}/>}</span>; }
function DiningCards({items, buildings, openBuilding}: {items:Dining[]; buildings:Building[]; openBuilding:(id:number)=>void}) { const [active,setActive]=useState<string|null>(null); const [q,setQ]=useState(''); const filtered=items.filter(x=>(x.name+' '+x.type+' '+buildings.filter(b=>x.building_ids.includes(b.id)).map(b=>b.name).join(' ')).toLowerCase().includes(q.toLowerCase())); const chosen=items.find(x=>x.id===active); return <><h2>{chosen?chosen.name:'Dining & Cafés'}</h2>{chosen?<button className="back-link" onClick={()=>setActive(null)}>Back to dining</button>:<input className="dining-search" value={q} onChange={e=>setQ(e.target.value)} placeholder="Search dining, cafés or buildings"/>}<div className="dining-grid">{(chosen?[chosen]:filtered).map(x=><article className="item-card dining-card" key={x.id}>{x.image_url?<ProfilePhoto url={x.image_url} name={x.name}/>:<div className="dining-photo"><Coffee size={32}/><small>Outlet photo not yet available</small></div>}<button className="text-action" onClick={()=>setActive(x.id)}>{x.name}</button><p>{x.type}</p><p><Clock size={15}/> {x.hours || 'Hours: check current official schedule'}</p><p>{x.note}</p><a href={x.menu} target="_blank" rel="noreferrer">Official menus & hours <ExternalLink size={14}/></a><a href={x.source} target="_blank" rel="noreferrer">University source</a>{buildings.filter(b=>x.building_ids.includes(b.id)).map(b=><button key={b.id} className="outline-btn" onClick={()=>{setActive(null);openBuilding(b.id)}}>{b.name}</button>)}</article>)}</div></>; }
function People({building}: {building: Building}) {
  const [search, setSearch] = useState('');
  const people = (building.people || []).filter(p => (p.name + ' ' + p.title + ' ' + p.office).toLowerCase().includes(search.toLowerCase()));
  return <><h2>Faculty & Staff</h2><p className="muted">Public university directory entries with offices verified in this building.</p>
    <div className="search-field"><Search size={18}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search faculty and staff"/></div>
    {!people.length && <p className="muted">No matching verified profiles are loaded.</p>}
    <div className="people-grid">{people.map(p=><article className="item-card person-card" key={p.name+'-'+p.office}><ProfilePhoto key={p.image_url} url={p.image_url} name={p.name} person/><div><h3>{p.name}</h3><p>{p.title}</p><p><MapPin size={15}/> {p.office}</p>{p.email && <a href={'mailto:'+p.email}>{p.email}</a>}{p.phone && <p><a href={'tel:'+p.phone}>{p.phone}</a></p>}{p.interests && <p>{p.interests}</p>}<SourceLink source={p.profile_url ? {...p.source,url:p.profile_url,title:'Official profile'} : p.source}/></div></article>)}</div>
    {(building.directory_sources || []).map(source=><SourceLink key={source.url} source={source}/>)}</>;
}


type SavedEvent = {event:LiveEvent; reminders:number[]; delivered:number[]};
const eventKey=(e:LiveEvent)=>JSON.stringify([e.url,e.start_time,e.title]);
const EventStore=React.createContext<{saved:SavedEvent[]; toggle:(e:LiveEvent)=>void; reminders:(e:LiveEvent,n:number[])=>void}>({saved:[],toggle:()=>{},reminders:()=>{}});
function calendarExport(e:LiveEvent, reminders:number[]){
 const start=new Date(e.start_time);
 if(!Number.isFinite(start.getTime()))return;
 const stamp=(d:Date)=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
 const escape=(v:string)=>v.replace(/\\/g,'\\\\').replace(/\r?\n/g,'\\n').replace(/;/g,'\\;').replace(/,/g,'\\,');
 const end=e.end_time?new Date(e.end_time):null;
 const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//CampusLens//Events//EN','BEGIN:VEVENT','UID:'+encodeURIComponent(eventKey(e))+'@campuslens','DTSTAMP:'+stamp(new Date()),'DTSTART:'+stamp(start),...(end&&Number.isFinite(end.getTime())&&end>start?['DTEND:'+stamp(end)]:[]),'SUMMARY:'+escape(e.title),'LOCATION:'+escape(e.location||''),'DESCRIPTION:'+escape(e.url),...reminders.flatMap(n=>['BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+escape(e.title),'TRIGGER:-PT'+n+'M','END:VALARM']),'END:VEVENT','END:VCALENDAR'];
 const url=URL.createObjectURL(new Blob([lines.join('\r\n')+'\r\n'],{type:'text/calendar;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='campuslens-event.ics';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
}
function EventActions({event}:{event:LiveEvent}){
 const store=React.useContext(EventStore), entry=store.saved.find(x=>eventKey(x.event)===eventKey(event));
 const [custom,C]=useState(''),[notice,N]=useState('');
 const valid=Number.isFinite(Date.parse(event.start_time));
 const reminders=entry?.reminders||[];
 const add=async(n:number)=>{if(!Number.isInteger(n)||n<1||n>525600||Date.parse(event.start_time)-n*60000<=Date.now()){N('Choose a reminder time that is still in the future.');return;}store.reminders(event,[...new Set([...reminders,n])]);if('Notification' in window){try{const permission=await Notification.requestPermission();N(permission==='granted'?'Reminder saved. CampusLens must stay open; export to your calendar for background alerts.':'Reminder saved for in-app alerts. Use your calendar for background alerts.');}catch{N('Reminder saved for in-app alerts.');}}else N('Reminder saved for in-app alerts.');};
 const calendar=(kind:string)=>{if(!valid)return;const start=new Date(event.start_time),end=event.end_time?new Date(event.end_time):null;if(kind==='ics'||reminders.length||!end||!Number.isFinite(end.getTime())||end<=start){calendarExport(event,reminders);N('Calendar file exported. Open it in your preferred calendar and confirm the event.');return;}const stamp=(d:Date)=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');const params=kind==='google'?new URLSearchParams({action:'TEMPLATE',text:event.title,dates:stamp(start)+'/'+stamp(end),location:event.location,details:event.url}):new URLSearchParams({path:'/calendar/action/compose',rru:'addevent',subject:event.title,startdt:start.toISOString(),enddt:end.toISOString(),location:event.location,body:event.url});window.open((kind==='google'?'https://calendar.google.com/calendar/render?':'https://outlook.live.com/calendar/0/deeplink/compose?')+params,'_blank','noopener,noreferrer');};
 return <div className="event-actions"><button className={`event-bookmark ${entry?"is-saved":""}`} aria-label={entry?"Remove saved event":"Save event"} title={entry?"Remove saved event":"Save event"} aria-pressed={!!entry} onClick={()=>store.toggle(event)}><Bookmark size={20} fill={entry?"currentColor":"none"}/></button>{entry&&valid&&<details><summary><Bell size={15}/> Reminders ({reminders.length})</summary><div className="event-reminder-options">{[15,30,60,120,1440,10080].map(n=><button className="outline-btn" key={n} disabled={reminders.includes(n)} onClick={()=>void add(n)}>{n<60?n+' min':n<1440?n/60+' hr':n/1440+' day(s)'}</button>)}</div><label>Custom minutes before<input type="number" min="1" max="525600" value={custom} onChange={e=>C(e.target.value)}/></label><button className="outline-btn" onClick={()=>void add(Number(custom))}>Add reminder</button>{reminders.map(n=><button key={n} className="outline-btn" onClick={()=>store.reminders(event,reminders.filter(x=>x!==n))}>{n} min before · Remove</button>)}<small>CampusLens alerts require this site to stay open. Calendar reminders can work in the background.</small></details>}{valid&&<details><summary><CalendarPlus size={15}/> Add to calendar</summary><button className="outline-btn" onClick={()=>calendar('google')}>Google Calendar</button><button className="outline-btn" onClick={()=>calendar('ics')}>Apple Calendar / ICS</button><button className="outline-btn" onClick={()=>calendar('outlook')}>Outlook Calendar</button></details>}{notice&&<small role="status">{notice}</small>}</div>;
}
function MyEvents(){const {saved}=React.useContext(EventStore);const [filter,F]=useState('Upcoming');const events=saved.filter(x=>filter==='All saved'||(filter==='Past'?Date.parse(x.event.start_time)<Date.now():Date.parse(x.event.start_time)>=Date.now())).map(x=>x.event);return <><div className="page-heading"><span className="eyebrow">YOUR SPACE</span><h1>My Events</h1><p>Keep track of saved events and reminders.</p></div><section className="content-card"><div className="event-periods">{['Upcoming','Past','All saved'].map(x=><button key={x} aria-pressed={filter===x} onClick={()=>F(x)}>{x}</button>)}</div>{events.length?<LiveEventCards events={events} status="saved"/>:<div className="empty-record">No saved events in this view.</div>}</section></>;}

function FilteredEvents({events,status}: {events:LiveEvent[];status:string}) {
 const [q,Q]=useState(''),[period,P]=useState('Upcoming'),[location,L]=useState(''),[from,F]=useState(''),[to,T]=useState(''),[sort,S]=useState('soon'),[view,V]=useState('cards');
 const day=(d:Date)=>new Intl.DateTimeFormat('en-CA',{timeZone:'America/Detroit',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
 const today=day(new Date());
 const shift=(n:number)=>{const d=new Date(today+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return day(d)};
 const locations=[...new Set(events.map(e=>e.location).filter(Boolean))].sort();
 const filtered=events.filter(e=>{const date=new Date(e.start_time);if(!Number.isFinite(date.getTime()))return period==='Upcoming'&&!location;
 const k=day(date);return (!q||[e.title,e.location].join(' ').toLowerCase().includes(q.toLowerCase()))&&(!location||e.location===location)&&
 (period==='Upcoming'||period==='Today'&&k===today||period==='Tomorrow'&&k===shift(1)||period==='This week'&&k>=today&&k<=shift(6)||period==='This month'&&k.slice(0,7)===today.slice(0,7)||period==='Custom'&&(!from||k>=from)&&(!to||k<=to));
 }).sort((a,b)=>sort==='name'?a.title.localeCompare(b.title):sort==='latest'?Date.parse(b.start_time)-Date.parse(a.start_time):Date.parse(a.start_time)-Date.parse(b.start_time));
 return <><div className="event-filters"><input aria-label="Search events" placeholder="Search events or locations" value={q} onChange={e=>Q(e.target.value)}/><div className="event-periods">{['Upcoming','Today','Tomorrow','This week','This month','Custom'].map(x=><button key={x} type="button" aria-pressed={period===x} onClick={()=>P(x)}>{x}</button>)}</div>{period==='Custom'&&<div className="event-filter-grid"><label>From<input type="date" value={from} onChange={e=>F(e.target.value)}/></label><label>To<input type="date" min={from} value={to} onChange={e=>T(e.target.value)}/></label></div>}<div className="event-filter-grid"><label>Building / location<select value={location} onChange={e=>L(e.target.value)}><option value="">All locations</option>{locations.map(x=><option key={x}>{x}</option>)}</select></label><label>Sort<select value={sort} onChange={e=>S(e.target.value)}><option value="soon">Soonest first</option><option value="latest">Latest first</option><option value="name">Name A–Z</option></select></label><label>View<select value={view} onChange={e=>V(e.target.value)}><option value="cards">Cards</option><option value="days">By date</option></select></label></div><button type="button" onClick={()=>{Q('');P('Upcoming');L('');F('');T('');S('soon');V('cards')}}>Reset filters</button><p className="muted">{filtered.length} of {events.length} events • Eastern time</p></div>{view==='days'&&filtered.length&&status!=='loading'&&status!=='unavailable'? [...new Set(filtered.map(e=>day(new Date(e.start_time))))].sort().map(k=><section key={k}><h3>{k}</h3><LiveEventCards events={filtered.filter(e=>day(new Date(e.start_time))===k)} status={status}/></section>):<LiveEventCards events={filtered} status={status}/>}</>
}

function LiveEventCards({
  events,
  status
}: {
  events: LiveEvent[];
  status: string;
}) {
  if (status === 'loading') {
    return (
      <div className="empty-record">
        <CalendarDays size={20} />
        Loading upcoming university events...
      </div>
    );
  }

  if (status === 'unavailable') {
    return (
      <div className="empty-record">
        <AlertCircle size={20} />
        The university calendar is temporarily unavailable.
        Please check the official calendar.
      </div>
    );
  }

  if (events.length === 0) {
    return (
      <div className="empty-record">
        <CalendarDays size={20} />
        No upcoming events were found for this location.
      </div>
    );
  }

  return (
    <>
      <p className="muted">
        {events.length} {status==='saved'?'saved':'upcoming'} event
        {events.length === 1 ? '' : 's'} found
        {status === 'cached' ? ' (cached results)' : ''}.
      </p>

      <div className="items-grid">
        {events.map((event, index) => {
          const date = new Date(event.start_time);

          const formattedDate = Number.isNaN(date.getTime())
            ? event.start_time
            : date.toLocaleString('en-US', {
                dateStyle: 'medium',
                timeStyle: 'short',
                timeZone: 'America/Detroit'
              });

          return (
            <article
              className="item-card"
              key={`${event.title}-${event.start_time}-${index}`}
            >
              <EventImage event={event} />
              <span className="eyebrow">
                <CalendarDays size={14} />
                MTU EVENT
              </span>

              <h3>{event.title}</h3>

              <p>
                <Clock size={15} />
                {' '}{formattedDate}
              </p>

              <p>
                <MapPin size={15} />
                {' '}{event.location}
              </p>

              <EventActions event={event}/>
              <a
                className="source-link"
                href={event.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                View official event
                <ExternalLink size={14} />
              </a>
            </article>
          );
        })}
      </div>
    </>
  );
}

function Items({
  items,
  empty
}: {
  items?: Item[];
  empty: string;
}) {
  if (!items?.length) {
    return (
      <div className="empty-record">
        <ShieldCheck size={20} />
        {empty}
      </div>
    );
  }

  return (
    <div className="items-grid">
      {items.map((item, index) => (
        <article
          className="item-card"
          key={item.id ?? index}
        >
          <strong>
            {item.name ||
              item.title ||
              (item.room_number
                ? `Room ${item.room_number}`
                : 'Record')}
          </strong>

          {item.room_type && <p>{item.room_type}</p>}
          {item.description && <p>{item.description}</p>}
          {item.notes && <p>{item.notes}</p>}

          {item.start_time && (
            <p>
              <Clock size={13} />
              {item.start_time}
              {item.end_time ? ` – ${item.end_time}` : ''}
            </p>
          )}

          <SourceLink source={item.source} />
        </article>
      ))}
    </div>
  );
}

type CampusTurn={events?:LiveEvent[];locationShared?:boolean;unavailable?:boolean;role:'user'|'assistant';text:string;attachment?:string;imageFile?:File;sharedPosition?:{latitude:number;longitude:number};nearby?:{id:number;name:string;meters:number}[]};
function ChatMarkdown({text}:{text:string}) {
  // Render a bounded Markdown subset as React nodes, never raw HTML.
  const inline=(value:string)=>value.split(/(\[[^\]\n]+\]\(https?:\/\/[^\s)]+\)|\*\*[^*\n]+\*\*|\*[^*\n]+\*|https?:\/\/[^\s<>()]+|\x60[^\x60\n]+\x60)/g).map((part,i)=>{
    const link=part.match(/^\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)$/);
    if(link)return <a key={i} href={link[2]} target="_blank" rel="noopener noreferrer">{link[1]}</a>;
    if(/^https?:\/\//.test(part))return <a key={i} href={part} target="_blank" rel="noopener noreferrer">{part}</a>;
    if(part.startsWith('**')&&part.endsWith('**'))return <strong key={i}>{part.slice(2,-2)}</strong>;
    if(part.startsWith('*')&&part.endsWith('*')&&part.length>2)return <em key={i}>{part.slice(1,-1)}</em>;
    if(part.charCodeAt(0)===96&&part.charCodeAt(part.length-1)===96)return <code key={i}>{part.slice(1,-1)}</code>;
    return <React.Fragment key={i}>{part}</React.Fragment>;
  });
  const blocks:React.ReactNode[]=[];const lines=text.replace(/\\u([0-9a-fA-F]{4})/g,(_,hex)=>String.fromCharCode(parseInt(hex,16))).replace(/\\u([0-9a-fA-F]{4})/g,(_,hex)=>String.fromCharCode(parseInt(hex,16))).replace(/\r\n/g,'\n').split('\n');
  for(let i=0;i<lines.length;){
    const line=lines[i].trim();if(!line){i++;continue;}
    const list=line.match(/^([-*+]|\d+\.)\s+(.+)$/);
    if(list){const ordered=/^\d/.test(list[1]);const items:React.ReactNode[]=[];const start=i;
      while(i<lines.length){const m=lines[i].trim().match(/^([-*+]|\d+\.)\s+(.+)$/);if(!m||/^\d/.test(m[1])!==ordered)break;items.push(<li key={i}>{inline(m[2])}</li>);i++;}
      blocks.push(ordered?<ol key={start}>{items}</ol>:<ul key={start}>{items}</ul>);continue;}
    if(/^#{1,6}\s/.test(line))blocks.push(<h4 key={i}>{inline(line.replace(/^#{1,6}\s+/,''))}</h4>);
    else blocks.push(<p key={i}>{inline(line)}</p>);i++;
  }
  return <div className="chat-markdown">{blocks}</div>;
}

function ChatImage({file}:{file:File}){
 const [url,setUrl]=useState('');
 const [failed,setFailed]=useState(false);
 useEffect(()=>{const next=URL.createObjectURL(file);setUrl(next);setFailed(false);return()=>URL.revokeObjectURL(next)},[file]);
 return url&&!failed?<img className="chat-message-image" src={url} alt={file.name||'Shared image'} onError={()=>setFailed(true)}/>:<small>{file.name}{failed?' (preview unavailable)':''}</small>;
}
function chatHistoryForStorage(turns:CampusTurn[]){
 return turns.map(({imageFile,sharedPosition,...turn})=>turn);
}
function CampusChat({openBuilding,navigate}:{openBuilding:(id:number)=>void;navigate:(p:Page)=>void}){
 const key='campuslens-chat-v1';
 const bottom=React.useRef<HTMLDivElement>(null),watch=React.useRef<number|null>(null); const [preview,Preview]=useState('');
 const [turns,U]=useState<CampusTurn[]>(()=>{try{return JSON.parse(localStorage.getItem(key)||'[]')}catch{return []}}),[q,Q]=useState(''),[file,F]=useState<File|null>(null),[busy,B]=useState(false),[pos,P]=useState<GeolocationCoordinates|null>(null),[notice,N]=useState('');
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(chatHistoryForStorage(turns)))}catch{}},[turns]);
 useEffect(()=>{if(turns.length||busy)bottom.current?.scrollIntoView({block:'nearest',behavior:'smooth'})},[turns,busy]);
 useEffect(()=>{if(!file||!file.type.startsWith('image/')){Preview('');return}const url=URL.createObjectURL(file);Preview(url);return()=>URL.revokeObjectURL(url)},[file]);
 function stopLocation(){if(watch.current!==null)navigator.geolocation.clearWatch(watch.current);watch.current=null;P(null);N('Location sharing stopped.');}
 useEffect(()=>()=>{if(watch.current!==null)navigator.geolocation.clearWatch(watch.current)},[]);
 function clear(){if(window.confirm('Clear this conversation history from this device?')){U([]);Q('');F(null);stopLocation();N('');localStorage.removeItem(key)}}
 function locate(){if(busy)return;if(pos){stopLocation();return}if(!navigator.geolocation){N('Location is unavailable.');return}B(true);N('Getting your location…');navigator.geolocation.getCurrentPosition(async p=>{P(p.coords);N('Location shared for this conversation.');await submit('Location shared',p.coords,true);},()=>{B(false);N('Location permission denied or unavailable. You can still enter a building name.')},{enableHighAccuracy:true,timeout:15000,maximumAge:0})}
 async function send(e:React.FormEvent){e.preventDefault();if(busy||(!q.trim()&&!file))return;if(file&&file.size>3*1024*1024){N('Choose an attachment under 3 MB.');return}await submit(q.trim()||'What can you tell me about this attachment?',pos,false)}
 async function submit(text:string,position:GeolocationCoordinates|null,shared:boolean){const data=new FormData();data.append('question',text);data.append('history',JSON.stringify(chatHistoryForStorage(turns.slice(-12))));data.append('location',JSON.stringify(position?{latitude:position.latitude,longitude:position.longitude,accuracy:position.accuracy}:null));if(file&&!shared)data.append('file',file);U(t=>[...t,{role:'user',text,locationShared:!!position,attachment:shared?undefined:file?.name,imageFile:!shared&&file?.type.startsWith('image/')?file:undefined,sharedPosition:shared&&position?{latitude:position.latitude,longitude:position.longitude}:undefined}]);if(!shared){Q('');F(null);}B(true);try{const res=await request<{answer:string;nearby:CampusTurn['nearby'];events?:LiveEvent[];unavailable?:boolean}>('/api/campus-chat',{method:'POST',body:data});U(t=>[...t,{role:'assistant',text:res.answer,nearby:res.nearby,events:res.events,unavailable:res.unavailable}])}catch{U(t=>[...t,{role:'assistant',text:"I'm having a little trouble processing your request right now. You can still explore campus buildings, find dining options or check upcoming events.",unavailable:true}])}finally{B(false)}}
 return <section className="campus-chat"><header><div className="chat-heading"><span className="chat-brand-icon"><MessageCircle size={22}/></span><div><h2>Ask CampusLens</h2><small>Your intelligent campus companion</small></div></div><button className="chat-action" disabled={busy} onClick={clear}>Clear history</button></header><div className="chat-thread">{!turns.length&&<div className="chat-welcome"><span className="chat-orb"><img src="/images/husky-icon.png" alt="Michigan Tech Husky logo"/></span><h1>How can I help you today?</h1><p>Your campus. Your questions. One place.</p><div className="chat-prompts">{[{q:'What buildings are near me?',t:"What's near me?",d:'Explore nearby places',emoji:'📍'},{q:'Identify a building from a photo',t:'Identify a place',d:'Take or upload a photo',emoji:'📸'},{q:'Find food nearby',t:'Find food',d:'Explore dining options',emoji:'🍔'},{q:'What events are happening today?',t:'Campus events',d:'Discover what is happening',emoji:'🎉'},{q:'Find faculty and staff',t:'Find someone',d:'Search the directory',emoji:'👩‍🏫'},{q:'Help me find my way around',t:'Get directions',d:'Explore the campus',emoji:'🗺️'}].map(({q,t,d,emoji})=><button className="chat-suggestion" key={q} onClick={()=>Q(q)}><span className="chat-emoji" aria-hidden="true">{emoji}</span><strong>{t}</strong><small>{d}</small></button>)}</div></div>}{turns.map((t,i)=><article className={'chat-turn '+t.role} key={i}><strong>{t.role==='user'?'You':'CampusLens'}</strong>{t.sharedPosition?<div className="chat-location-card"><MapPin size={22} aria-hidden="true"/><div><strong>Shared location</strong><a href={"https://www.google.com/maps/search/?api=1&query="+encodeURIComponent(t.sharedPosition.latitude+","+t.sharedPosition.longitude)} target="_blank" rel="noopener noreferrer">View on map ↗</a></div></div>:t.locationShared&&<small className="chat-location-label">📍 Location shared</small>}{t.imageFile?<ChatImage file={t.imageFile}/>:t.attachment&&<small>{t.attachment}</small>}{t.role==='assistant'?<ChatMarkdown text={t.text}/>:<p style={{whiteSpace:'pre-wrap',overflowWrap:'anywhere'}}>{t.text}</p>}{t.role==='assistant'&&!!t.events?.length&&<div className="chat-event-cards">{t.events.map(e=><article className="item-card" key={eventKey(e)}><h3>{e.title}</h3><p><Clock size={15}/> {new Date(e.start_time).toLocaleString('en-US',{timeZone:'America/Detroit'})}</p><p><MapPin size={15}/> {e.location}</p><EventActions event={e}/><a href={e.url} target="_blank" rel="noreferrer">Official event ↗</a></article>)}</div>}{t.unavailable&&<div className="chat-recovery"><button className="chat-action" onClick={()=>navigate('Dining & Cafés')}>🍴 Browse dining</button><button className="chat-action" onClick={()=>navigate('Buildings')}>🏫 Find a building</button><button className="chat-action" onClick={()=>navigate('Events')}>📅 Events</button><button className="chat-action" onClick={()=>{const previous=turns.slice(0,i).reverse().find(v=>v.role==='user');if(previous){Q(previous.text);if(previous.attachment)N('Please attach your file again before sending.');}}}>Try again</button></div>}{t.nearby?.map(x=><button className="chat-action" key={x.id} onClick={()=>openBuilding(x.id)}>{x.name} · {x.meters} m straight-line</button>)}</article>)}{busy&&<p className="chat-thinking">CampusLens is thinking…</p>}<div ref={bottom}/></div><form className="chat-composer" onSubmit={send}><textarea rows={3} maxLength={4000} value={q} onChange={e=>Q(e.target.value)} onKeyDown={e=>{if(e.key==='Enter'&&!e.shiftKey&&!e.nativeEvent.isComposing&&window.matchMedia('(pointer:fine)').matches){e.preventDefault();e.currentTarget.form?.requestSubmit()}}} placeholder="Ask CampusLens anything…"/>{file&&<div className="chat-attachment">{preview&&<img src={preview} alt="Attachment preview"/>}{file.name} <button type="button" onClick={()=>F(null)}>Remove</button></div>}<div className="chat-tools"><label className="chat-action" title="Attach file"><Upload size={16}/><span className="chat-tool-label">Attach</span><input hidden type="file" accept="image/jpeg,image/png,image/webp,application/pdf,text/plain" onChange={e=>{F(e.target.files?.[0]||null);e.target.value=''}}/></label><label className="chat-action" title="Camera"><Camera size={16}/><span className="chat-tool-label">Camera</span><input hidden type="file" accept="image/*" capture="environment" onChange={e=>{F(e.target.files?.[0]||null);e.target.value=''}}/></label><button type="button" className="chat-action" onClick={locate} disabled={busy} aria-label={pos?"Stop location":"Use location"}><MapPin size={16}/><span className="chat-tool-label">{pos?'Stop location':'Use location'}</span></button><button type="submit" className="gold-btn" disabled={busy||(!q.trim()&&!file)} aria-label="Send message"><ArrowUpRight size={22}/></button></div><small>{notice||'Optional attachments and location are sent with your question. Chat text is saved on this device; image previews and precise location cards are temporary.'}</small></form><small>CampusLens may make mistakes. Verify important information.</small></section>
}

function TodayCampus({buildings,events,status,navigate,openBuilding}:{buildings:Building[];events:LiveEvent[];status:string;navigate:(p:Page)=>void;openBuilding:(id:number)=>void}){
 const [weather,W]=useState<{temperature_2m:number;weather_code:number;high:number;low:number}|null>(null),[now,N]=useState(new Date());
 useEffect(()=>{const timer=setInterval(()=>N(new Date()),60000);return()=>clearInterval(timer)},[]);
 useEffect(()=>{const c=new AbortController();const load=()=>fetch('https://api.open-meteo.com/v1/forecast?latitude=47.12&longitude=-88.55&current=temperature_2m,weather_code&daily=temperature_2m_max,temperature_2m_min&temperature_unit=fahrenheit&timezone=America%2FDetroit',{signal:c.signal}).then(r=>{if(!r.ok)throw Error();return r.json()}).then(d=>W({...d.current,high:d.daily.temperature_2m_max[0],low:d.daily.temperature_2m_min[0]})).catch(()=>{});load();const timer=setInterval(load,900000);return()=>{c.abort();clearInterval(timer)}},[]);
 const date=(v:Date)=>v.toLocaleDateString('en-CA',{timeZone:'America/Detroit'}),today=date(now),todays=events.filter(e=>date(new Date(e.start_time))===today).sort((a,b)=>Date.parse(a.start_time)-Date.parse(b.start_time));
 const eligible=buildings.filter(b=>b.image_url&&b.image_source&&b.description?.trim()).sort((a,b)=>a.id-b.id);
 const day=Math.floor(Date.parse(today+'T00:00:00Z')/86400000);
 const featured=eligible.length?eligible[((day%eligible.length)+eligible.length)%eligible.length]:null;
 const code=weather?.weather_code??-1,condition=code===0?'Clear':code<=3&&code>=1?'Cloudy':code===45||code===48?'Fog':code>=71&&code<=77||code===85||code===86?'Snow':code>=95?'Thunderstorms':code>=51?'Rain or showers':'Conditions unavailable',emoji=code===0?'☀️':condition==='Snow'?'🌨️':condition==='Rain or showers'?'🌧️':condition==='Thunderstorms'?'⛈️':'☁️';
 return <section className="content-card today-campus"><div className="section-head"><div><span className="eyebrow">YOUR DAILY CAMPUS BRIEF</span><h2>Today's Campus Brief</h2><p className="muted">Weather, dining, events and a place to discover.</p></div><span className="brief-date"><CalendarDays size={16}/>{now.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric',timeZone:'America/Detroit'})}</span></div><div className="daily-grid"><a className="daily-tile weather-tile" href="https://open-meteo.com/" target="_blank" rel="noreferrer"><strong>{emoji} Campus weather</strong><b className="brief-value">{weather?Math.round(weather.temperature_2m)+'°F':'—'}</b><small>{weather?condition+' · Houghton':'Weather unavailable'}</small>{weather&&<small>High {Math.round(weather.high)}° · Low {Math.round(weather.low)}°</small>}<small>Open-Meteo ↗</small></a><button className="daily-tile dining-tile" onClick={()=>navigate('Dining & Cafés')}><strong>🍽️ Dining today</strong><img className="brief-photo dining-wraps" src="/images/wraps.webp" alt="Chicken wraps"/><small>Explore dining, menus and current hours</small><span className="brief-link">View dining →</span></button><button className="daily-tile events-tile" onClick={()=>navigate('Events')}><strong>🎉 Campus events</strong><b className="brief-value">{status==='loading'?'Loading…':status==='unavailable'?'Unavailable':todays.length+' '+(todays.length===1?'event':'events')}</b>{todays.slice(0,2).map((e,i)=><div className="brief-event" key={e.url+i}><strong>{e.title}</strong><small>{new Date(e.start_time).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit',timeZone:'America/Detroit'})} · {e.location}</small></div>)}<span className="brief-link">View all events →</span></button><button className="daily-tile building-tile" disabled={!featured} onClick={()=>featured&&openBuilding(featured.id)}><strong>🏫 Building of the day</strong>{featured&&<img className="brief-photo" src={featured.image_url} alt={featured.name}/>}<strong>{featured?.name||'No featured building available'}</strong><small className="brief-description">{featured?.description}</small><span className="brief-link">View building →</span></button></div></section>
}
function ExploreNearby({buildings,openBuilding}:{buildings:Building[];openBuilding:(id:number)=>void}){
 const [position,P]=useState<GeolocationCoordinates|null>(null),[message,M]=useState(''),[filter,F]=useState('all'),[expanded,E]=useState(false);
 const ranked=buildings.filter(b=>Number.isFinite(b.latitude)&&Number.isFinite(b.longitude)&&(filter==='all'||DINING.some(d=>d.building_ids.includes(b.id)))).map(b=>{const rad=Math.PI/180;const a=position?Math.sin((b.latitude!-position.latitude)*rad/2)**2+Math.cos(position.latitude*rad)*Math.cos(b.latitude!*rad)*Math.sin((b.longitude!-position.longitude)*rad/2)**2:0;return {b,d:position?12742000*Math.asin(Math.sqrt(Math.min(1,a))):null}}).sort((a,b)=>(a.d??0)-(b.d??0));
 function locate(){if(!navigator.geolocation){M('Location unavailable');return}M('Requesting location…');navigator.geolocation.getCurrentPosition(p=>{P(p.coords);M('Location shared for this view only.')},()=>M('Location unavailable or permission denied.'),{timeout:10000,enableHighAccuracy:true})}
 const lat=position?.latitude??47.12,lon=position?.longitude??-88.55;
 const map='https://www.openstreetmap.org/export/embed.html?bbox='+encodeURIComponent([lon-.012,lat-.006,lon+.012,lat+.006].join(','))+'&layer=mapnik'+(position?'&marker='+encodeURIComponent(lat+','+lon):'');
 return <section className="content-card nearby-campus"><div className="section-head"><div><span className="eyebrow">EXPLORE YOUR SURROUNDINGS</span><h2>📍 Explore nearby</h2></div><button className="outline-btn" onClick={()=>E(!expanded)}>{expanded?'Hide map':'Explore map'}</button></div>{expanded&&<><div className="nearby-controls"><button className="outline-btn" onClick={locate}>Use my location</button>{position&&<button className="outline-btn" onClick={()=>{P(null);M('Location removed.')}}>Stop sharing</button>}<select aria-label="Location category" value={filter} onChange={e=>F(e.target.value)}><option value="all">Buildings</option><option value="dining">Dining & cafés</option></select></div><p className="muted">{message||'Location sharing is optional. Opening the map loads OpenStreetMap.'}</p><iframe title="Interactive OpenStreetMap campus map" src={map} loading="lazy" referrerPolicy="no-referrer" className="nearby-map"/><a href={CAMPUS_MAP} target="_blank" rel="noreferrer">Official MTU campus map ↗</a>{!ranked.length&&<p className="muted">Verified building coordinates are not available for this category yet. Browse the official map or directory instead.</p>}{ranked.slice(0,8).map(({b,d})=><div className="nearby-result" key={b.id}><button className="text-action" onClick={()=>openBuilding(b.id)}>{b.name}</button>{d!==null&&<small>{Math.round(d)} m straight-line</small>}<a href={'https://www.google.com/maps/dir/?api=1&destination='+encodeURIComponent(b.latitude+','+b.longitude)+'&travelmode=walking'} target="_blank" rel="noreferrer">Directions ↗</a></div>)}</>}</section>
}

function App() {
  const [buildings, setBuildings] = useState<Building[]>([]);
  const [selected, setSelected] = useState<Building | null>(null);

  const [prediction, setPrediction] =
    useState<Prediction | null>(null);

  const [photo, setPhoto] = useState<File | null>(null);
  const [preview, setPreview] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [expandedCategories, setExpandedCategories] = useState<Record<string, boolean>>({});

  const [tab, setTab] = useState<BuildingTab>('Overview');

  const [question, setQuestion] = useState('');
  const [answer, setAnswer] = useState('');
  const [answerSources, setAnswerSources] =
    useState<Source[]>([]);
  const [chatBusy, setChatBusy] = useState(false);

  const [page, setPage] = useState<Page>('Home');
  const trail = React.useRef<{page:Page; selected:Building|null; tab:BuildingTab; scroll:number}[]>([]);
  const pendingScroll = React.useRef<number|null>(null);
  React.useLayoutEffect(()=>{if(pendingScroll.current!==null){window.scrollTo({top:pendingScroll.current,behavior:'instant'});pendingScroll.current=null;}},[page,selected]);
  function goBack(){const previous=trail.current.pop();pendingScroll.current=previous?.scroll||0;setPage(previous?.page||'Home');setSelected(previous?.selected||null);setTab(previous?.tab||'Overview');setMobileMenu(false);setError('');}
  const [mobileMenu, setMobileMenu] = useState(false);
  const [sidebarHidden,setSidebarHidden]=useState(()=>localStorage.getItem('campuslens-sidebar-hidden')==='true');
  useEffect(()=>{localStorage.setItem('campuslens-sidebar-hidden',String(sidebarHidden))},[sidebarHidden]);
  useEffect(()=>{if(!mobileMenu)return;const close=(e:KeyboardEvent)=>{if(e.key==='Escape')setMobileMenu(false)};window.addEventListener('keydown',close);return()=>window.removeEventListener('keydown',close)},[mobileMenu]);

  const [theme, setTheme] = useState<'dark' | 'light'>(() =>
    localStorage.getItem('campuslens-theme') === 'dark'
      ? 'dark'
      : 'light'
  );

  const [favorites, setFavorites] = useState<number[]>(() => {
    try {
      return JSON.parse(
        localStorage.getItem('campuslens-favorites') || '[]'
      );
    } catch {
      return [];
    }
  });

  const [savedEvents,setSavedEvents]=useState<SavedEvent[]>(()=>{try{const data=JSON.parse(localStorage.getItem('campuslens-saved-events')||'[]');return Array.isArray(data)?data:[];}catch{return [];}});
  const [eventAlert,setEventAlert]=useState('');
  useEffect(()=>{localStorage.setItem('campuslens-saved-events',JSON.stringify(savedEvents));},[savedEvents]);
  useEffect(()=>{const tick=()=>{const now=Date.now();for(const x of savedEvents){const start=Date.parse(x.event.start_time);const due=x.reminders.filter(n=>!x.delivered.includes(n)&&now>=start-n*60000&&now<start);if(!due.length)continue;setEventAlert(x.event.title+' starts soon. '+x.event.location);if('Notification' in window&&Notification.permission==='granted'){try{new Notification('CampusLens event reminder',{body:x.event.title+' · '+x.event.location});}catch{}}setSavedEvents(old=>old.map(y=>eventKey(y.event)===eventKey(x.event)?{...y,delivered:[...new Set([...y.delivered,...due])]}:y));}};tick();const id=setInterval(tick,15000);return()=>clearInterval(id);},[savedEvents]);
  const eventStore={saved:savedEvents,toggle:(event:LiveEvent)=>setSavedEvents(old=>old.some(x=>eventKey(x.event)===eventKey(event))?old.filter(x=>eventKey(x.event)!==eventKey(event)):[...old,{event,reminders:[],delivered:[]}]),reminders:(event:LiveEvent,reminders:number[])=>setSavedEvents(old=>old.map(x=>eventKey(x.event)===eventKey(event)?{...x,reminders,delivered:x.delivered.filter(n=>reminders.includes(n))}:x))};
  // LIVE EVENTS STATE
  const [liveEvents, setLiveEvents] =
    useState<LiveEvent[]>([]);
  const [eventsStatus, setEventsStatus] =
    useState('loading');

  const [buildingEvents, setBuildingEvents] =
    useState<LiveEvent[]>([]);
  const [buildingEventsStatus, setBuildingEventsStatus] =
    useState('loading');

  // THEME
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('campuslens-theme', theme);
  }, [theme]);

  // FAVORITES
  useEffect(() => {
    localStorage.setItem(
      'campuslens-favorites',
      JSON.stringify(favorites)
    );
  }, [favorites]);

  // LOAD BUILDINGS
  useEffect(() => {
    request<Building[]>('/api/buildings')
      .then(setBuildings)
      .catch(e => setError(e.message));
  }, []);

  // CLEAN UP IMAGE PREVIEWS
  useEffect(() => {
    return () => {
      if (preview) URL.revokeObjectURL(preview);
    };
  }, [preview]);

  // LOAD ALL UPCOMING MTU EVENTS
  useEffect(() => {
    let cancelled = false;

    request<EventsResponse>('/api/events')
      .then(data => {
        if (cancelled) return;
        setLiveEvents(data.events);
        setEventsStatus(data.status);
      })
      .catch(() => {
        if (!cancelled) {
          setEventsStatus('unavailable');
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  // LOAD EVENTS FOR THE SELECTED BUILDING
  useEffect(() => {
    if (!selected || tab !== 'Events') return;

    let cancelled = false;

    setBuildingEvents([]);
    setBuildingEventsStatus('loading');

    request<EventsResponse>(
      `/api/buildings/${selected.id}/events`
    )
      .then(data => {
        if (cancelled) return;

        setBuildingEvents(data.events);
        setBuildingEventsStatus(data.status);
      })
      .catch(() => {
        if (!cancelled) {
          setBuildingEventsStatus('unavailable');
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selected?.id, tab]);

  const filtered = useMemo(() => {
    const search = query.toLowerCase();

    return buildings.filter(building =>
      `${building.name} ${building.abbreviation} ${(building.aliases || []).join(' ')} ${building.category || ''} ${building.description}`
        .toLowerCase()
        .includes(search)
    );
  }, [buildings, query]);

  function navigate(destination: Page) {
    if(destination===page&&!selected){setMobileMenu(false);window.scrollTo({top:0,behavior:'instant'});return;}
    pendingScroll.current=0;
    trail.current.push({page,selected,tab,scroll:window.scrollY});
    setPage(destination);
    setSelected(null);
    setMobileMenu(false);
    setError('');
  }

  async function openBuilding(id: number) {
    setLoading(true);
    setError('');

    try {
      const building = await request<Building>(
        `/api/buildings/${id}`
      );

      trail.current.push({page,selected,tab,scroll:window.scrollY});
      pendingScroll.current=0;
      setSelected(building);
      setPrediction(null);
      setTab('Overview');
      setQuestion('');
      setAnswer('');
      setAnswerSources([]);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  function chooseFile(file?: File) {
    if (!file) return;

    const allowed = [
      'image/jpeg',
      'image/png',
      'image/webp'
    ];

    if (
      !allowed.includes(file.type) ||
      file.size > 8 * 1024 * 1024
    ) {
      setError(
        'Please select a JPG, PNG or WebP image under 8 MB.'
      );
      return;
    }

    setPhoto(file);
    setPreview(URL.createObjectURL(file));
    setPrediction(null);
    setError('');
  }

  async function analyze() {
    if (!photo) return;

    setLoading(true);
    setError('');
    setPrediction(null);

    const form = new FormData();
    form.append('file', photo);

    try {
      const result = await request<Prediction>(
        '/api/recognize',
        {
          method: 'POST',
          body: form
        }
      );

      setPrediction(result);
    } catch (e) {
      setError(String(e));
    } finally {
      setLoading(false);
    }
  }

  async function ask(e: React.FormEvent) {
    e.preventDefault();

    if (!selected || question.trim().length < 2) {
      return;
    }

    setChatBusy(true);
    setAnswer('');

    try {
      const response = await request<{
        answer: string;
        sources: Source[];
      }>('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          building_id: selected.id,
          question
        })
      });

      setAnswer(response.answer);
      setAnswerSources(response.sources || []);
    } catch (e) {
      setAnswer(String(e));
    } finally {
      setChatBusy(false);
    }
  }

  function toggleFavorite(id: number) {
    setFavorites(current =>
      current.includes(id)
        ? current.filter(value => value !== id)
        : [...current, id]
    );
  }

  const nav: [Page, React.ReactNode][] = [
    ['Home', <Home size={18} />],
    ['Buildings', <Building2 size={18} />],
    ['Dining & Cafés', <Coffee size={18} />],
    ['Events', <CalendarDays size={18} />],
    ['Saved Buildings', <Heart size={18} />],
    ['Ask CampusLens', <MessageCircle size={18} />]
  ];

  return (<EventStore.Provider value={eventStore}>
    <div className="app-shell">
      <header className="topbar">
        <button
          className="brand"
          onClick={() => navigate('Home')}
        >
          <span className="brand-symbol">
  <img
    src="/images/husky-icon.png"
    alt="Michigan Tech Husky icon"
    className="brand-logo-img"
  />
</span>

          <span className="brand-text">
            <strong>
              MTU <em>CampusLens</em>
            </strong>
            <small>
              Michigan Technological University · Student project
            </small>
          </span>
        </button>

        <nav className="topnav">
          {nav.map(([destination, icon]) => (
            <button
              key={destination}
              className={
                page === destination ? 'active' : ''
              }
              onClick={() => navigate(destination)}
            >
              {icon}
              {destination}
            </button>
          ))}
        </nav>

        <div className="top-actions">
          <button className="icon-btn desktop-sidebar-toggle" aria-label={sidebarHidden?"Show sidebar":"Hide sidebar"} aria-expanded={!sidebarHidden} onClick={()=>setSidebarHidden(v=>!v)}><PanelLeft size={20}/></button>
          <button
            className="icon-btn"
            aria-label="Switch theme"
            title="Switch light/dark theme"
            onClick={() =>
              setTheme(current =>
                current === 'dark' ? 'light' : 'dark'
              )
            }
          >
            {theme === 'dark'
              ? <Sun size={19} />
              : <Moon size={19} />}
          </button>

          <button
            className="icon-btn mobile-menu"
            aria-label="Toggle menu"
            onClick={() => setMobileMenu(!mobileMenu)}
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>
        </div>
      </header>

      <div className={`layout ${sidebarHidden?"sidebar-hidden":""}`}>{eventAlert&&<div className="event-alert" role="alert">{eventAlert}<button onClick={()=>setEventAlert("")}>Dismiss</button></div>}
        {mobileMenu&&<button className="sidebar-scrim" aria-label="Close navigation" onClick={()=>setMobileMenu(false)}/>}
        <aside
          className={`sidebar ${mobileMenu ? 'open' : ''}`}
        >
          <div className="side-label">DISCOVER</div>

          {nav.filter(([destination]) => destination !== 'Saved Buildings').map(([destination, icon]) => (
            <button
              key={destination}
              className={`side-item ${
                page === destination ? 'active' : ''
              }`}
              onClick={() => navigate(destination)}
            >
              {icon}
              {destination}
            </button>
          ))}

          <div className="side-divider" />

          <details className="campus-resources" open><summary className="side-label">CAMPUS RESOURCES <ChevronDown size={14}/></summary>
          {[[ "Campus map",CAMPUS_MAP],["MTU events",EVENT_URL],["Rozsa Center",ROZSA_URL],["Registrar","https://www.mtu.edu/registrar/"],["University Library","https://www.mtu.edu/library/"],["Career Services","https://www.mtu.edu/career/"],["Graduate School","https://www.mtu.edu/gradschool/"],["International Programs & Services","https://www.mtu.edu/international/"],["Health & Wellness","https://www.mtu.edu/wellness/"],["Campus Safety","https://www.mtu.edu/publicsafety/"],["IT Support","https://www.mtu.edu/it/"],["Campus Transportation","https://www.mtu.edu/transportation/"]].map(([name,url])=><a key={name} className="side-item" href={url} target="_blank" rel="noreferrer"><ExternalLink size={15}/>{name}</a>)}
          </details>
          <div className="side-divider" />

          <div className="side-label">YOUR SPACE</div>

          <button className={`side-item ${page === 'Saved Buildings' ? 'active' : ''}`} onClick={() => navigate('Saved Buildings')}>
            <Heart size={18} />
            Saved Buildings ({favorites.length})
          </button>

          <button className={`side-item ${page === 'My Events' ? 'active' : ''}`} onClick={()=>navigate('My Events')}><CalendarDays size={18}/> My Events ({savedEvents.length})</button>
          <div className="side-foot">
            <span>✦ CAMPUSLENS</span>
            <p>
              Built by students. Grounded in public MTU information.
            </p>
          </div>
        </aside>

        <main className={`main-area ${!selected&&page==="Ask CampusLens"?"chat-page":""}`}>
          {(selected||page!=="Home"||trail.current.length>0)&&<button type="button" className="back-link global-back" onClick={goBack}><ArrowLeft size={17}/> Back</button>}
          {error && (
            <div className="error-box" role="alert">
              <AlertCircle size={18} />
              {error}
            </div>
          )}

          {selected ? (
            <>


              <ProfilePhoto key={selected.id} url={selected.image_url} name={selected.name}/>
              {selected.image_source && <SourceLink source={selected.image_source}/>}
              <div className="building-banner">
                <span className="eyebrow">
                  BUILDING {selected.campus_map_number ?? '—'}
                  {' '}· CAMPUSLENS
                </span>

                <h1>{selected.name}</h1>

                <p>
                  <MapPin size={17} />
                  {selected.address}
                </p>

                <button
                  className={`favorite-btn ${
                    favorites.includes(selected.id)
                      ? 'saved'
                      : ''
                  }`}
                  onClick={() => toggleFavorite(selected.id)}
                >
                  <Heart
                    size={17}
                    fill={
                      favorites.includes(selected.id)
                        ? 'currentColor'
                        : 'none'
                    }
                  />
                  {favorites.includes(selected.id)
                    ? 'Saved'
                    : 'Save building'}
                </button>
              </div>

              <div className="tabs">
                {tabs.filter(value=>value !== 'Dining & Cafés' || DINING.some(x=>x.building_ids.includes(selected.id))).map(value => (
                  <button
                    key={value}
                    className={
                      tab === value ? 'active' : ''
                    }
                    onClick={() => setTab(value)}
                  >
                    {value}
                  </button>
                ))}
              </div>

              <section className="content-card">
                {tab === 'Overview' && (
                  <>
                    <div className="section-head">
                      <div>
                        <span className="eyebrow">
                          BUILDING PROFILE
                        </span>
                        <h2>About this building</h2>
                      </div>
                      <ShieldCheck className="accent" />
                    </div>

                    <p className="body-copy">
                      {selected.description}
                    </p>

                    <div className="metric-row">
                      <div>
                        <Building2 size={21} />
                        <strong>
                          {(selected.departments?.length || 0) +
                            (selected.offices?.length || 0)}
                        </strong>
                        <span>
                          Verified departments & offices
                        </span>
                      </div>

                      <div>
                        <BookOpen size={21} />
                        <strong>
                          {selected.rooms?.length || 0}
                        </strong>
                        <span>Verified rooms</span>
                      </div>

                      <div>
                        <CalendarDays size={21} />
                        <strong>
                          {selected.events?.length || 0}
                        </strong>
                        <span>Curated events</span>
                      </div>
                    </div>

                    <SourceLink source={selected.source} />

                    <p className="disclaimer">
                      Building records are curated snapshots.
                      Check the Events tab for live calendar listings.
                    </p>
                  </>
                )}

                {tab === 'Departments & offices' && (
                  <>
                    <h2>Departments</h2>
                    {(selected.directory_sources || []).map(source => <SourceLink key={source.url} source={source}/>)}

                    <Items
                      items={selected.departments}
                      empty="No verified department records are loaded."
                    />

                    <h2 className="subhead">
                      Offices & facilities
                    </h2>

                    <Items
                      items={selected.offices}
                      empty="No verified office records are loaded."
                    />
                    {!!selected.labs?.length && <><h2 className="subhead">Research laboratories & facilities</h2><Items items={selected.labs} empty="No verified laboratory records are loaded."/></>}
                  </>
                )}

                {tab === 'Dining & Cafés' && <DiningCards key={selected.id} items={DINING.filter(x=>x.building_ids.includes(selected.id))} buildings={buildings} openBuilding={openBuilding}/>}
                {tab === 'Faculty & Staff' && <People key={selected.id} building={selected}/>}

                {tab === 'Events' && (
                  <>
                    <div className="section-head">
                      <div>
                        <span className="eyebrow">
                          LIVE CAMPUS CALENDAR
                        </span>
                        <h2>Events at {selected.name}</h2>
                      </div>
                      <CalendarDays className="accent" />
                    </div>

                    <p className="muted">
                      Upcoming events retrieved from Michigan
                      Tech's official university calendar.
                    </p>

                    <LiveEventCards
                      events={buildingEvents}
                      status={buildingEventsStatus}
                    />

                    <div className="resource-buttons">
                      <a
                        href={EVENT_URL}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Official MTU events
                        <ArrowUpRight size={16} />
                      </a>

                      <a
                        href={ROZSA_URL}
                        target="_blank"
                        rel="noreferrer"
                      >
                        Rozsa calendar
                        <ArrowUpRight size={16} />
                      </a>
                    </div>
                  </>
                )}

                {tab === 'Classes & rooms' && (
                  <>
                    <h2>Verified rooms</h2>

                    <Items
                      items={selected.rooms}
                      empty="No verified room records are loaded."
                    />

                    <h2 className="subhead">
                      Published classes
                    </h2>

                    <Items
                      items={selected.classes}
                      empty="No verified class schedules are loaded."
                    />
                  </>
                )}

                {tab === 'Location' && (
                  <>
                    <h2>Find this building</h2>

                    <p className="body-copy">
                      {selected.address}
                    </p>

                    <a
                      className="gold-btn inline"
                      href={selected.map_url || CAMPUS_MAP}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <MapPin size={17} />
                      Open official campus map
                      <ArrowUpRight size={16} />
                    </a>
                  </>
                )}

                {tab === 'Ask CampusLens' && (
                  <>
                    <h2>Ask CampusLens</h2>

                    <p className="muted">
                      Ask about {selected.abbreviation}.
                      Answers use curated building records
                      and cite available sources.
                    </p>

                    <form
                      className="ask-form"
                      onSubmit={ask}
                    >
                      <input
                        value={question}
                        onChange={e =>
                          setQuestion(e.target.value)
                        }
                        minLength={2}
                        maxLength={500}
                        placeholder="Which departments are in this building?"
                      />

                      <button
                        className="gold-btn"
                        disabled={
                          chatBusy ||
                          question.trim().length < 2
                        }
                      >
                        {chatBusy ? 'Thinking…' : 'Ask AI'}
                        <ArrowUpRight size={17} />
                      </button>
                    </form>

                    {answer && (
                      <div className="answer">
                        <MessageCircle size={19} />

                        <div>
                          <p>{answer}</p>

                          {answerSources.map((source, index) => (
                            <SourceLink
                              key={index}
                              source={source}
                            />
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}
              </section>
            </>
          ) : page === 'Home' ? (
            <>
              <section className="hero">
                <div className="hero-inner">
                  <span className="eyebrow">
                    ✦ EXPLORE MICHIGAN TECH
                  </span>

                  <h1>
                    Discover MTU
                    <br />
                    buildings, events
                    <br />
                    <em>& resources.</em>
                  </h1>

                  <p>
                    Identify a building from a photo,
                    explore verified campus information,
                    and ask questions with AI.
                  </p>

                  <div className="hero-actions">
                    <button
                      className="gold-btn"
                      onClick={() => navigate('Buildings')}
                    >
                      <Camera size={18} />
                      Identify a building
                    </button>

                    <button
                      className="outline-btn"
                      onClick={() => navigate('Buildings')}
                    >
                      Explore buildings
                      <ChevronRight size={17} />
                    </button>
                  </div>
                </div>

                <div className="hero-art campus-photo">
  <img
    src="/images/mtu-campus.webp"
    alt="Aerial view of Michigan Technological University campus"
    className="campus-hero-image"
  />

  <span className="campus-photo-label">
    <MapPin size={14} />
    MICHIGAN TECH · HOUGHTON, MI
  </span>
</div>
              </section>

              <TodayCampus buildings={buildings} events={liveEvents} status={eventsStatus} navigate={navigate} openBuilding={openBuilding}/>
              <div className="quick-actions">
                <button
                  onClick={() => navigate('Buildings')}
                >
                  <Camera />
                  <span>
                    <strong>Identify a building</strong>
                    <small>
                      Upload a photo for AI recognition
                    </small>
                  </span>
                  <ChevronRight />
                </button>

                <button
                  onClick={() => navigate('Buildings')}
                >
                  <Layers />
                  <span>
                    <strong>Explore buildings</strong>
                    <small>
                      Browse supported campus locations
                    </small>
                  </span>
                  <ChevronRight />
                </button>

                <button
                  onClick={() => navigate('Events')}
                >
                  <CalendarDays />
                  <span>
                    <strong>Campus events</strong>
                    <small>
                      Live university calendar listings
                    </small>
                  </span>
                  <ChevronRight />
                </button>

                <button
                  onClick={() => navigate('Ask CampusLens')}
                >
                  <MessageCircle />
                  <span>
                    <strong>Ask CampusLens</strong>
                    <small>
                      Grounded answers about buildings
                    </small>
                  </span>
                  <ChevronRight />
                </button>
              </div>

              <div className="home-columns">
                <section className="content-card">
                  <div className="section-head">
                    <div>
                      <span className="eyebrow">
                        WHAT'S HAPPENING
                      </span>
                      <h2>Campus events</h2>
                    </div>

                    <button
                      className="text-action"
                      onClick={() => navigate('Events')}
                    >
                      Explore
                      <ArrowUpRight size={16} />
                    </button>
                  </div>

                  <div className="event-promo">
                    <CalendarDays size={30} />

                    <div>
                      <strong>
                        Upcoming events at Michigan Tech
                      </strong>

                      {eventsStatus === 'loading' ? (
                        <p>Loading university events...</p>
                      ) : eventsStatus === 'unavailable' ? (
                        <p>
                          The live calendar is temporarily
                          unavailable.
                        </p>
                      ) : (
                        <p>
                          {liveEvents.length} upcoming
                          university events retrieved.
                        </p>
                      )}

                      <button
                        className="text-action"
                        onClick={() => navigate('Events')}
                      >
                        Explore events
                        <ArrowUpRight size={14} />
                      </button>
                    </div>
                  </div>

                  {liveEvents.slice(0, 2).map((event, index) => (
                    <div
                      className="event-promo"
                      key={`${event.start_time}-${index}`}
                    >
                      <EventImage event={event} compact />

                      <div>
                        <strong>{event.title}</strong>

                        <p>
                          {new Date(
                            event.start_time
                          ).toLocaleString('en-US', {
                            dateStyle: 'medium',
                            timeStyle: 'short',
                            timeZone: 'America/Detroit'
                          })}
                        </p>

                        <EventActions event={event}/>
                        <a
                          href={event.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          View event
                          <ExternalLink size={14} />
                        </a>
                      </div>
                    </div>
                  ))}
                </section>

                <section className="content-card">
                  <div className="section-head">
                    <div>
                      <span className="eyebrow">
                        START EXPLORING
                      </span>
                      <h2>Featured buildings</h2>
                    </div>

                    <button
                      className="text-action"
                      onClick={() => navigate('Buildings')}
                    >
                      View all
                      <ArrowUpRight size={16} />
                    </button>
                  </div>

                  <div className="featured-grid">
                    {[1029,1047,1003,1028,1,1012,4,6].flatMap(id=>buildings.filter(b=>b.id===id && !!b.image_url)).map(building => (
                      <button
                        key={building.id}
                        className="featured-tile"
                        onClick={() =>
                          openBuilding(building.id)
                        }
                      >
                        <Thumb key={building.id} building={building}/>

                        <span>
                          <strong>{building.name}</strong>
                          <small>
                            {building.abbreviation}
                          </small>
                        </span>

                        <ChevronRight size={18} />
                      </button>
                    ))}
                  </div>
                </section>
              </div>

              <div className="trust-line">
                <ShieldCheck size={18} />
                Information is sourced from public
                university pages. This is an independent
                student prototype, not an official MTU application.
              </div>
            </>
          ) : page === 'Buildings' ? (
            <>
              <div className="page-heading">
                <span className="eyebrow">
                  EXPLORE THE CAMPUS
                </span>

                <h1>Find your next destination.</h1>

                <p>
                  Upload a photo for an AI suggestion or
                  choose a building from the curated directory.
                </p>
              </div>

              <ExploreNearby buildings={buildings} openBuilding={openBuilding}/>
              <div className="explore-grid">
                <section className="content-card">
                  <h2>
                    <Camera size={23} />
                    Identify a building
                  </h2>

                  <p className="muted">
                    JPG, PNG or WebP · up to 8 MB
                  </p>

                  <label className="upload-zone">
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      onChange={e =>
                        chooseFile(e.target.files?.[0])
                      }
                    />

                    {preview ? (
                      <img
                        src={preview}
                        alt="Uploaded building"
                      />
                    ) : (
                      <>
                        <Upload size={34} />
                        <strong>
                          Upload or take a photo
                        </strong>
                        <span>
                          AI will suggest a supported
                          campus building
                        </span>
                      </>
                    )}
                  </label>
                  <label className="mobile-building-camera">
                    <Camera size={18}/> Take photo
                    <input type="file" accept="image/jpeg,image/png,image/webp" capture="environment" onChange={e=>chooseFile(e.target.files?.[0])}/>
                  </label>

                  <button
                    className="gold-btn wide"
                    disabled={!photo || loading}
                    onClick={analyze}
                  >
                    {loading
                      ? 'Analyzing photo…'
                      : 'Recognize building'}
                    <ArrowUpRight size={17} />
                  </button>

                  {prediction && (() => {
                    const match = buildings.find(b => b.id === prediction.building_id);
                    const recognized = prediction.status === 'recognized' && !!match;
                    return recognized && match ? (
                      <div className="prediction recognition-match">
                        <div className="recognition-heading"><Search size={21}/><strong>Possible campus match</strong><span className="recognition-confidence">AI estimate: {prediction.confidence || 'Unspecified'}</span></div>
                        <div className="recognition-detail"><Thumb key={match.id} building={match}/><div><h3>{match.name}</h3><small>Michigan Technological University</small><p>Please confirm this is {match.name}. {match.description}</p></div></div><p className="recognition-intro">Explore the building to learn more about its facilities, available events and location.</p>
                        <button className="gold-btn" onClick={()=>openBuilding(match.id)}>Explore building <ChevronRight size={16}/></button>
                        
                        <button className="recognition-manual" onClick={()=>{document.getElementById('manual-building-search')?.focus();document.getElementById('manual-building-search')?.scrollIntoView({block:'center',behavior:'smooth'});}}>Not the right building? Search manually</button>
                      </div>
                    ) : <div className="prediction"><strong>{prediction.status==='identified'?'Image identified':'Recognition uncertain'}</strong><p>{prediction.message}</p>{prediction.evidence&&<p>{prediction.evidence}</p>}</div>;
                  })()}
                </section>

                <section className="content-card">
                  <h2>
                    <Search size={23} />
                    Browse campus buildings
                  </h2>

                  <p className="muted">
                    Works without an AI key.
                  </p>

                  <div className="search-field">
                    <Search size={18} />

                    <input
                      value={query}
                      onChange={e =>
                        { setQuery(e.target.value); setExpandedCategories({}); }
                      }
                      id="manual-building-search" placeholder="Search buildings, departments…"
                    />
                  </div>

                  <p className="muted">{filtered.length} locations found across {CAMPUS_CATEGORIES.length} categories.</p>
                  {CAMPUS_CATEGORIES.map(category => {
                    const locations = filtered.filter(building => building.category === category);
                    if (!locations.length) return null;
                    return (
                      <section className="campus-category" key={category} aria-label={category}>
                        <button className="campus-category-toggle" aria-expanded={expandedCategories[category] ?? Boolean(query.trim())} onClick={() => setExpandedCategories(current => ({...current, [category]: !(current[category] ?? Boolean(query.trim()))}))}>
                          <span>{category}</span><span className="category-count">{locations.length}</span><ChevronDown size={19} className={(expandedCategories[category] ?? Boolean(query.trim())) ? 'category-chevron expanded' : 'category-chevron'} />
                        </button>
                        {(expandedCategories[category] ?? Boolean(query.trim())) && <div className="building-results">
                          {locations.map(building => (
                            <button key={building.id} onClick={() => openBuilding(building.id)}>
                              <Thumb key={building.id} building={building}/>
                              <span><strong>{building.name}</strong><small>{building.abbreviation}{building.location_type === 'campus_location' ? ' · Campus location' : ''}</small></span>
                              <ChevronRight size={17} />
                            </button>
                          ))}
                        </div>}
                      </section>
                    );
                  })}
                  {!filtered.length && <p className="muted">No matching campus locations.</p>}
                </section>
              </div>
            </>
          ) : page === 'My Events' ? (<MyEvents/>) : page === 'Saved Buildings' ? (
            <>
              <div className="page-heading"><span className="eyebrow">YOUR SPACE</span><h1>Saved Buildings</h1><p>Quickly return to your favorite campus locations.</p></div>
              <section className="content-card">
                <h2><Heart size={23} /> Saved Buildings ({favorites.length})</h2>
                {!favorites.length ? <div className="empty-record"><Heart size={20} /> No saved buildings yet. Open a building and select Save building.</div> :
                  !buildings.length ? <p className="muted">Building directory is not loaded yet.</p> :
                  <div className="saved-list">{buildings.filter(building => favorites.includes(building.id)).map(building => (
                    <div className="saved-row" key={building.id}>
                      <div className="building-results"><button onClick={() => openBuilding(building.id)}><Thumb key={building.id} building={building}/><span><strong>{building.name}</strong><small>{building.abbreviation}</small></span><ChevronRight size={17} /></button></div>
                      <button className="icon-btn saved-remove" aria-label={`Remove ${building.name} from saved buildings`} title="Remove saved building" onClick={() => toggleFavorite(building.id)}><Heart size={20} fill="currentColor" /></button>
                    </div>
                  ))}</div>}
                <button className="outline-btn" onClick={() => navigate('Buildings')}>Browse buildings <ChevronRight size={17} /></button>
              </section>
            </>
          ) : page === 'Dining & Cafés' ? (
            <section className="content-card"><DiningCards items={DINING} buildings={buildings} openBuilding={openBuilding}/></section>
          ) : page === 'Events' ? (
            <>
              <div className="page-heading">
                <span className="eyebrow">
                  CAMPUS LIFE
                </span>

                <h1>What's happening at MTU?</h1>

                <p>
                  Discover upcoming university events,
                  performances, and campus activities
                  from Michigan Tech's official calendar.
                </p>
              </div>

              <section className="content-card">
                <div className="section-head">
                  <div>
                    <span className="eyebrow">
                      LIVE UNIVERSITY CALENDAR
                    </span>

                    <h2>Upcoming MTU events</h2>
                  </div>

                  <CalendarDays className="accent" />
                </div>

                <FilteredEvents
                  events={liveEvents}
                  status={eventsStatus}
                />

                <div className="resource-buttons">
                  <a
                    href={EVENT_URL}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Full MTU calendar
                    <ArrowUpRight size={16} />
                  </a>

                  <a
                    href={ROZSA_URL}
                    target="_blank"
                    rel="noreferrer"
                  >
                    Rozsa performances
                    <ArrowUpRight size={16} />
                  </a>
                </div>
              </section>
            </>
          ) : (
            <CampusChat openBuilding={openBuilding} navigate={navigate}/>
          )}

          <footer className="footer">
            <span>
              © 2026 MTU CampusLens · Student prototype
            </span>

            <span>
              Not affiliated with or endorsed by
              Michigan Technological University.
            </span>
          </footer>
        </main>
      </div>
    </div>
    </EventStore.Provider>
  );
}

createRoot(
  document.getElementById('root')!
).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
