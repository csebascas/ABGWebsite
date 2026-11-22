// Calendar days follow the Ann Arbor time zone, including daylight saving transitions.
window.aibgMonth = function (state) {
  const zone = 'America/New_York';
  const key = date => new Intl.DateTimeFormat('en-CA', { timeZone: zone, year:'numeric', month:'2-digit', day:'2-digit' }).format(date);
  const today = key(new Date());
  const [year, month] = today.split('-').map(Number);
  const first = new Date(Date.UTC(year, month - 1 + (state.monthOffset || 0), 1));
  const monthEnd = new Date(Date.UTC(first.getUTCFullYear(), first.getUTCMonth()+1, 0));
  const iso = date => date.toISOString().slice(0,10);
  const stamp = date => new Date(date).toISOString().replace(/[-:]/g,'').split('.')[0]+'Z';
  const events = (state.allEvents || []).map(e => {
    const params = new URLSearchParams({ action:'TEMPLATE', text:e.title, dates:stamp(e.date)+'/'+stamp(e.end), location:e.location });
    const event = {...e, time:new Date(e.date).toLocaleTimeString('en-US',{timeZone:zone,hour:'numeric',minute:'2-digit'}), google:'https://calendar.google.com/calendar/render?'+params};
    event.open = () => showCalendarDialog(event.title, event.when, event.location, [
      {label:'Add to Google Calendar',href:event.google,external:true},
      {label:'Full event details',href:event.url}
    ]);
    return event;
  });
  const agenda = events.filter(e => key(new Date(e.date)) <= iso(monthEnd) && key(new Date(Date.parse(e.end)-1)) >= iso(first));
  const days = [];
  const count = Math.ceil((first.getUTCDay()+monthEnd.getUTCDate())/7)*7;
  for(let i=0;i<count;i++){
    const date = new Date(+first+(i-first.getUTCDay())*86400000);
    const day = iso(date), inMonth = date.getUTCMonth()===first.getUTCMonth();
    days.push({label:date.getUTCDate(),cls:inMonth?(day===today?'today':''):'out',events:inMonth?agenda.filter(e=>key(new Date(e.date))<=day && key(new Date(Date.parse(e.end)-1))>=day):[]});
  }
  const webcal='webcal://'+location.host+'/api/events/calendar.ics';
  return {days,agenda,weekdays:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],monthTitle:first.toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'}),
    noEvents:!agenda.length,monthMessage:state.allEvents?'No events scheduled this month.':state.calendarMessage || 'Loading events…',
    connectGoogle() {
      if (!['localhost','127.0.0.1','[::1]'].includes(location.hostname)) {
        window.open('https://calendar.google.com/calendar/r?cid='+encodeURIComponent(webcal),'_blank','noopener');
        return;
      }
      const upcoming = events.filter(e => Date.parse(e.end) > Date.now());
      showCalendarDialog('Connect Google Calendar',
        'Full-calendar sync requires a public site. In this local preview, choose an event to save in Google Calendar.', '',
        upcoming.map(e => ({label:e.title,href:e.google,external:true})));
    }
  };
};

function showCalendarDialog(title, when, locationText, links) {
  const dialog = document.createElement('dialog');
  dialog.className = 'calendar-dialog';
  dialog.setAttribute('aria-labelledby','calendar-dialog-title');
  const opener = document.activeElement;
  const close = document.createElement('button');
  close.type = 'button';
  close.className = 'calendar-close';
  close.setAttribute('aria-label','Close');
  close.textContent = '×';
  close.onclick = () => dialog.close();
  dialog.append(close);
  const heading = document.createElement('h2');
  heading.className = 'hd';
  heading.id = 'calendar-dialog-title';
  heading.textContent = title;
  dialog.append(heading);
  for (const text of [when, locationText].filter(Boolean)) {
    const p = document.createElement('p');
    p.textContent = text;
    dialog.append(p);
  }
  const actions = document.createElement('div');
  actions.className = 'calendar-actions';
  for (const link of links) {
    const a = document.createElement('a');
    a.href = link.href;
    a.textContent = link.label;
    if (link.external) { a.target = '_blank'; a.rel = 'noopener'; }
    actions.append(a);
  }
  dialog.append(actions);
  dialog.addEventListener('close', () => { dialog.remove(); opener?.focus({preventScroll:true}); }, {once:true});
  document.querySelector('.r').append(dialog);
  dialog.showModal();
}
