import { useEffect, useRef, useState } from 'react';
import type { FormEvent } from 'react';

// 데모용 계측 레이어: GA4 퍼널 설계를 보여 주기 위해 dataLayer로 이벤트만 쌓습니다.
// 실제 수치·전환율은 만들지 않습니다. 주소에 ?debug_track=1 을 붙이면 콘솔에 순서가 찍힙니다.
type TrackParams = Record<string, string | number | boolean>;
function track(event: string, params: TrackParams = {}) {
  const w = window as unknown as { dataLayer?: unknown[]; __vistaEvents?: unknown[] };
  w.dataLayer = w.dataLayer || [];
  const payload = { event, demo: 'vista_lumina_onboarding', ...params };
  w.dataLayer.push(payload);
  w.__vistaEvents = w.__vistaEvents || [];
  w.__vistaEvents.push(payload);
  if (new URLSearchParams(window.location.search).has('debug_track')) {
    console.info('[vista]', event, params);
  }
}

const stories = [
  { image: 'images/paris-courtyard.webp', place: 'PARIS, FRANCE', title: <>Somewhere special.<br /><i>Something uniquely you.</i></>, description: '머무는 순간이, 당신만의 이야기가 되는 곳.', alt: '담쟁이와 햇살이 어우러진 파리 호텔의 안뜰' },
  { image: 'images/room.webp', place: 'A MOMENT OF YOUR OWN', title: <>Stay a little longer.<br /><i>Feel a little more.</i></>, description: '온전히 나에게 집중하는, 여유로운 하루.', alt: '따스한 빛이 들어오는 럭셔리 호텔 객실' },
  { image: 'images/dining.webp', place: 'EXPERIENCES TO REMEMBER', title: <>Beyond the ordinary.<br /><i>Closer to extraordinary.</i></>, description: '취향을 채우는 미식, 오래도록 남는 순간.', alt: '정성스럽게 준비된 호텔의 파인 다이닝' },
];
const interests = [
  ['stay', 'bed', '여유로운 스테이', '온전한 쉼을 위한 공간'],
  ['dining', 'dining', '미식의 즐거움', '감각을 깨우는 다이닝'],
  ['wellness', 'sun', '웰니스 & 휴식', '나를 돌보는 특별한 시간'],
  ['culture', 'globe', '로컬 & 문화', '새로운 도시의 숨은 이야기'],
];
function Icon({ name, className = '' }: { name: string; className?: string }) {
  const paths: Record<string, React.ReactNode> = {
    arrow: <><path d="M4 12h15M13 6l6 6-6 6" /></>,
    back: <path d="m14 6-6 6 6 6" />,
    check: <path d="m5 12 4 4L19 6" />,
    eye: <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" /><circle cx="12" cy="12" r="3" /></>,
    lock: <><rect x="6" y="10" width="12" height="10" rx="2" /><path d="M8 10V7a4 4 0 0 1 8 0v3M12 14v2" /></>,
    pin: <><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" /><circle cx="12" cy="10" r="2" /></>,
    sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1" /></>,
    globe: <><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="4" ry="9" /><path d="M3 12h18" /></>,
    bed: <><path d="M3 18V7m18 11v-8H3m0 6h18M6 10V6h12v4M3 18v3m18-3v3" /></>,
    dining: <><path d="M5 3v6a3 3 0 0 0 6 0V3M8 3v18M20 3c-5 4-5 10 0 10V3Zm0 10v8" /></>,
    star: <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />,
  };
  return <svg className={`h-5 w-5 shrink-0 ${className}`} aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">{paths[name] || paths.star}</svg>;
}
function Photo({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  return failed ? <svg role="img" aria-label={alt} className="h-full w-full bg-[#7b826c]" viewBox="0 0 600 900"><path fill="#c6bda8" d="M80 130h440v770H80z" />{[0, 1, 2, 3, 4].map(row => [0, 1, 2].map(col => <path key={`${row}-${col}`} fill="#465449" d={`M${130 + col * 130} ${200 + row * 145}h70v100h-70z`} />))}</svg> : <img src={src} alt={alt} onError={() => setFailed(true)} className="h-full w-full object-cover" />;
}
const fieldClass = 'mt-2 h-12 w-full rounded-md border border-[#d9d9d0] bg-transparent px-4 text-sm text-[#243b31] outline-none transition placeholder:text-[#777a72] focus:border-[#294c3d] focus:ring-2 focus:ring-[#294c3d]/15';
const buttonClass = 'min-h-12 rounded-md bg-[#234638] px-5 text-sm font-medium text-white transition hover:bg-[#17372a] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#9c8256] focus-visible:ring-offset-4';

export default function App() {
  const [slide, setSlide] = useState(0);
  const [paused, setPaused] = useState(false);
  const [step, setStep] = useState(0);
  const [showPassword, setShowPassword] = useState(false);
  const [login, setLogin] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [selected, setSelected] = useState<string[]>([]);
  const [agreed, setAgreed] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [notice, setNotice] = useState('');
  const [legal, setLegal] = useState('');
  const [saved, setSaved] = useState(true);
  const started = useRef(false);
  function markStart(method: string) {
    if (started.current) return;
    started.current = true;
    track('sign_up_start', { method, demo_step: 1 });
  }
  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => setSlide(s => (s + 1) % stories.length), 6500);
    return () => window.clearInterval(timer);
  }, [paused]);
  function update(key: keyof typeof form, value: string) {
    if (!login) markStart('email');
    setForm(previous => ({ ...previous, [key]: value }));
    setNotice('');
  }
  function next(event: FormEvent) {
    event.preventDefault();
    if (login) {
      setNotice('현재는 디자인 미리보기입니다. 실제 계정 로그인은 아직 연결되지 않았습니다.');
      return;
    }
    if (step === 0) {
      if (!/^(?=.*[A-Za-z])(?=.*\d).{8,}$/.test(form.password)) {
        setNotice('비밀번호는 영문과 숫자를 포함해 8자 이상 입력해 주세요.');
        return;
      }
      setNotice('');
      markStart('email');
      setStep(1);
      track('step_view', { demo_step: 2, step_name: 'preference_select' });
    } else {
      try {
        localStorage.setItem('vista-lumina-profile', JSON.stringify({ name: form.name, email: form.email, interests: selected, marketing, createdAt: new Date().toISOString() }));
      } catch { setSaved(false); }
      setStep(2);
      track('sign_up_complete', { method: 'email', interests_count: selected.length, marketing_opt_in: marketing, demo_step: 3 });
    }
  }
  return (
    <main className="min-h-screen overflow-x-hidden bg-[#f9f8f4] font-sans text-[#243b31] selection:bg-[#dbe4d8] md:flex">
      <section className="relative m-3 min-h-[510px] overflow-hidden rounded-xl bg-[#344538] md:sticky md:top-4 md:m-4 md:mr-0 md:h-[calc(100svh-32px)] md:min-h-[680px] md:w-[46%] lg:w-[48%]" aria-label="비스타 루미나 이야기">
        {stories.map((story, index) => <div key={story.place} className={`absolute inset-0 transition-opacity duration-[1600ms] motion-reduce:transition-none ${slide === index ? 'opacity-100' : 'opacity-0'}`} aria-hidden={slide !== index}><Photo src={story.image} alt={story.alt} /></div>)}
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-black/5 to-[#0b2118]/90" />
        <div className="relative flex h-full min-h-[510px] flex-col justify-between p-7 text-white md:min-h-full md:p-9 lg:p-12">
          <div className="flex items-center gap-3">
            <div className="relative font-serif text-[48px] leading-none tracking-[-9px] pr-2">VL<span className="absolute left-[26px] top-1 h-11 w-px rotate-[15deg] bg-white/70" /></div>
            <div className="border-l border-white/40 pl-4"><p className="font-serif text-lg tracking-[0.18em]">VISTA LUMINA</p><p className="mt-1 text-[12px] tracking-[0.2em]">HOTELS & RESORTS</p></div>
          </div>
          <div className="pb-1 pt-24">
            <div className="mb-6 flex items-center gap-2 text-xs tracking-[0.19em]"><span className="h-px w-7 bg-[#e7d7b6]" /> A STAY, A STORY, A NEW YOU</div>
            <h1 key={slide} className="font-serif text-[37px] leading-[1.16] tracking-[-0.035em] lg:text-[47px] xl:text-[56px]">{stories[slide].title}</h1>
            <p className="mt-5 text-sm font-light tracking-wide text-[#f5f1e8] lg:text-base">{stories[slide].description}</p>
            <div className="mt-10 flex items-center justify-between border-t border-white/30 pt-5">
              <div className="flex items-center gap-2 text-xs tracking-[0.12em]"><Icon name="pin" className="!h-4 !w-4" />{stories[slide].place}</div>
              <div className="flex items-center gap-1">
                {stories.map((_, index) => <button key={index} aria-label={`${index + 1}번째 이야기`} aria-pressed={slide === index} onClick={() => setSlide(index)} className="flex min-h-11 min-w-7 items-center justify-center focus-visible:ring-2 focus-visible:ring-white"><span className={`h-[3px] rounded-full transition-all ${slide === index ? 'w-7 bg-white' : 'w-3 bg-[#c2c8c0]'}`} /></button>)}
                <button aria-label={paused ? '자동 재생 시작' : '자동 재생 일시 정지'} aria-pressed={paused} onClick={() => setPaused(!paused)} className="ml-2 min-h-11 min-w-8 text-sm focus-visible:ring-2 focus-visible:ring-white">{paused ? '▷' : 'Ⅱ'}</button>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="flex min-w-0 flex-1 flex-col px-5 sm:px-7 md:px-9 lg:px-14 xl:px-20">
        <header className="flex min-h-24 items-center justify-end gap-2 text-sm text-[#62675f]">
          <span>{login ? '아직 회원이 아니신가요?' : '이미 회원이신가요?'}</span>
          <button onClick={() => { setLogin(!login); setStep(0); setNotice(''); }} className="min-h-11 font-semibold text-[#294a3a] underline decoration-[#a9b5a7] underline-offset-4 focus-visible:ring-2">{login ? '회원가입' : '로그인'}</button>
        </header>
        <div className="mx-auto flex w-full max-w-[440px] flex-1 flex-col justify-center pb-10 pt-3 md:py-5">
          <nav aria-label="가입 진행 상황" className="mb-10 flex items-center">
            {['계정 만들기', '취향 알아보기', '가입 완료'].map((label, index) => <div key={label} className={`flex items-center ${index < 2 ? 'flex-1' : ''}`}>
              <div className="flex min-w-0 items-center gap-1.5 whitespace-nowrap sm:gap-2">
                <span aria-current={step === index ? 'step' : undefined} className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${step >= index ? 'bg-[#294b3b] text-white' : 'border border-[#d6d7ce] text-[#777a70]'}`}>{step > index ? <Icon name="check" className="!h-3.5 !w-3.5" /> : index + 1}</span>
                <span className={`text-[11px] sm:text-xs ${step === index ? 'font-semibold text-[#294b3b]' : 'text-[#71756c]'}`}>{label}</span>
              </div>
              {index < 2 && <div className="mx-1.5 h-px min-w-2 flex-1 bg-[#d9ddd3] sm:mx-2 lg:mx-3" />}
            </div>)}
          </nav>

          {step < 2 ? <>
            <p className="mb-3 text-xs font-medium tracking-[0.2em] text-[#8a7150]">YOUR JOURNEY STARTS HERE</p>
            <h2 className="font-serif text-[43px] leading-tight tracking-[-0.035em] lg:text-[50px]">{login ? 'Welcome Back' : step === 0 ? 'Begin Your Stay' : 'Make It Yours'}</h2>
            <p className="mt-3 text-base font-medium">{login ? '다시 만나 반갑습니다.' : step === 0 ? '당신만의 특별한 여정, 지금 시작하세요.' : `${form.name}님은 어떤 순간을 좋아하시나요?`}</p>
            <p className="mt-2 text-sm leading-relaxed text-[#6c7168]">{step === 0 ? '가입하고 비스타 루미나의 멤버만을 위한 혜택을 만나보세요.' : '관심 있는 경험을 선택해 주세요. 여러 개를 선택할 수 있어요.'}</p>

            {step === 0 && <>
              <div className="mt-7 grid grid-cols-2 gap-3">
                {['Google', 'Apple'].map(provider => <button key={provider} onClick={() => { markStart(provider.toLowerCase()); track('social_login_preview', { provider, demo_step: 1 }); setNotice(`${provider} 로그인은 아직 연결되지 않았습니다. 아래 이메일로 미리보기 가입을 진행해 주세요.`); }} className="flex min-h-12 items-center justify-center gap-2 rounded-md border border-[#d7d9d0] text-sm transition hover:bg-[#eeeee7] focus-visible:ring-2 focus-visible:ring-[#294c3d]">
                  {provider === 'Google' ? <span className="text-xl font-bold text-[#4285f4]" aria-hidden="true">G</span> : <svg aria-hidden="true" className="h-5 w-5 shrink-0" viewBox="0 0 24 24" fill="currentColor"><path d="M17.1 12.5c0-2 1.6-3 1.7-3.1-1-1.5-2.6-1.7-3.2-1.7-1.4-.2-2.7.8-3.4.8-.7 0-1.8-.8-2.9-.8-1.5 0-2.9.9-3.7 2.2-1.6 2.7-.4 6.7 1.1 8.9.7 1.1 1.5 2.2 2.6 2.1 1 0 1.5-.7 2.9-.7s1.8.7 2.9.7c1.2 0 1.9-1.1 2.6-2.1.8-1.2 1.2-2.4 1.2-2.5-.1 0-2.8-1.1-2.8-3.8ZM14.8 6.3c.6-.8 1.1-1.9 1-3-.9 0-2.1.6-2.8 1.4-.6.7-1.2 1.8-1.1 2.9 1.1.1 2.2-.5 2.9-1.3Z" /></svg>}{provider}로 계속하기
                </button>)}
              </div>
              <div className="my-6 flex items-center gap-4 text-xs text-[#777b71]"><span className="h-px flex-1 bg-[#dfe0d7]" />또는 이메일로 {login ? '로그인' : '가입하기'}<span className="h-px flex-1 bg-[#dfe0d7]" /></div>
            </>}

            <form onSubmit={next} className={step === 1 ? 'mt-7' : ''}>
              {step === 0 ? <div className="space-y-4">
                {!login && <label className="block text-sm font-medium">이름<input aria-label="이름" autoComplete="name" required value={form.name} onChange={e => update('name', e.target.value)} className={fieldClass} placeholder="성함을 입력해 주세요" /></label>}
                <label className="block text-sm font-medium">이메일<input aria-label="이메일" type="email" autoComplete="email" required value={form.email} onChange={e => update('email', e.target.value)} className={fieldClass} placeholder="example@email.com" /></label>
                <label className="block text-sm font-medium">비밀번호<div className="relative"><input aria-label="비밀번호" type={showPassword ? 'text' : 'password'} autoComplete={login ? 'current-password' : 'new-password'} minLength={8} required value={form.password} onChange={e => update('password', e.target.value)} className={`${fieldClass} pr-12`} placeholder="영문, 숫자 포함 8자 이상" /><button type="button" aria-label={showPassword ? '비밀번호 숨기기' : '비밀번호 보기'} aria-pressed={showPassword} onClick={() => setShowPassword(!showPassword)} className="absolute bottom-0 right-0 flex h-12 w-12 items-center justify-center text-[#6d7468] focus-visible:ring-2"><Icon name="eye" /></button></div></label>
                {!login && <label className="flex min-h-11 cursor-pointer items-start gap-2.5 pt-2 text-xs leading-6 text-[#636a60]"><input type="checkbox" required checked={agreed} onChange={e => setAgreed(e.target.checked)} className="mt-1 h-4 w-4 shrink-0 accent-[#294b3b]" /><span><button type="button" onClick={() => setLegal(legal ? '' : '이용약관 및 개인정보 처리방침: 이 화면은 서비스 미리보기입니다. 입력 정보는 이 브라우저에만 저장되며, 비밀번호는 저장하지 않습니다. 언제든 브라우저의 사이트 데이터에서 삭제할 수 있습니다.')} className="underline underline-offset-4 focus-visible:ring-2">이용약관 및 개인정보 처리방침</button>에 동의합니다. <span className="text-[#294b3b]">(필수)</span></span></label>}
              </div> : <>
                <div className="grid grid-cols-2 gap-3">
                  {interests.map(([id, icon, title, description]) => <button key={id} type="button" aria-pressed={selected.includes(id)} onClick={() => { const on = selected.includes(id); const nextSelected = on ? selected.filter(item => item !== id) : [...selected, id]; setSelected(nextSelected); track('preference_select', { interest_id: id, action: on ? 'remove' : 'select', selected_count: nextSelected.length, demo_step: 2 }); }} className={`relative min-h-36 rounded-lg border p-4 text-left transition focus-visible:ring-2 focus-visible:ring-[#294b3b] ${selected.includes(id) ? 'border-[#294b3b] bg-[#edf0e7]' : 'border-[#dadcd2] hover:border-[#8b9a86]'}`}>
                    <Icon name={icon} className="mb-4 !h-6 !w-6" /><p className="text-sm font-semibold">{title}</p><p className="mt-1 text-xs text-[#636c5f]">{description}</p>{selected.includes(id) && <Icon name="check" className="absolute right-3 top-3 !h-4 !w-4" />}
                  </button>)}
                </div>
                <label className="mt-5 flex min-h-11 items-center gap-3 text-sm text-[#626b5e]"><input type="checkbox" checked={marketing} onChange={e => setMarketing(e.target.checked)} className="h-4 w-4 accent-[#294b3b]" />맞춤 여행 소식과 특별 혜택 받기 (선택)</label>
              </>}
              {legal && <p className="mt-3 rounded bg-[#eeeee6] p-3 text-sm leading-relaxed">{legal}</p>}
              {notice && <p role="status" className="mt-3 rounded-md bg-[#f0ebe0] p-3 text-sm leading-relaxed text-[#73532e]">{notice}</p>}
              <button type="submit" className={`${buttonClass} mt-5 flex w-full items-center justify-center gap-3`}>{login ? '로그인' : step === 0 ? '다음으로' : '나만의 여정 시작하기'}<Icon name="arrow" className="!h-4 !w-4" /></button>
              {step === 1 && <button type="button" onClick={() => setStep(0)} className="mt-3 flex min-h-11 w-full items-center justify-center gap-1 text-sm text-[#65705f] focus-visible:ring-2"><Icon name="back" className="!h-4 !w-4" />이전 단계로</button>}
            </form>
            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#6c7466]"><Icon name="lock" className="!h-3.5 !w-3.5" />당신의 소중한 개인정보를 안전하게 보호합니다.</div>
          </> : <div className="py-10 text-center">
            <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-full border border-[#bdcbb8] bg-[#edf1e7]"><Icon name="check" className="!h-9 !w-9" /></div>
            <p className="mb-3 text-xs tracking-[0.2em] text-[#8a7150]">YOUR NEXT CHAPTER</p>
            <h2 className="font-serif text-5xl">Welcome to<br /><i>Vista Lumina.</i></h2>
            <p className="mt-6 text-lg">{form.name}님, 환영합니다.</p>
            <p className="mt-3 text-sm leading-7 text-[#66705e]">당신만을 위한 특별한 여정이 시작됩니다.<br />선택한 취향 {selected.length}개로 나만의 경험을 준비했어요.</p>
            <div className="mt-7 rounded-lg bg-[#eeeee5] p-5 text-left text-sm leading-7 text-[#59634f]">{saved ? '미리보기 프로필이 이 브라우저에 저장되었습니다.' : '브라우저 저장이 제한되어 이번 화면에서만 유지됩니다.'} 실제 계정 생성, 예약 및 소셜 로그인은 연결되어 있지 않습니다.</div>
            <button onClick={() => setStep(1)} className={`${buttonClass} mt-7 w-full`}>내 여행 취향 수정하기</button>
          </div>}
        </div>
        <footer className="mx-auto flex w-full max-w-[500px] flex-wrap items-center justify-between gap-3 border-t border-[#e2e3d9] py-6 text-xs text-[#777b71]"><span>© {new Date().getFullYear()} Vista Lumina. All rights reserved.</span><span className="flex items-center gap-1.5"><Icon name="globe" className="!h-3.5 !w-3.5" />한국어 · KR</span></footer>
      </section>
    </main>
  );
}
