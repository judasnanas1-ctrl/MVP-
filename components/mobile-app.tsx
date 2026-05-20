"use client"

import { useState, useEffect, useCallback } from "react"
import { User, Settings, FileText, Shield, Heart, ChevronRight, Plus, Trash2, Check, X, Edit2, BookOpen } from "lucide-react"
import {
  clearDayCounter,
  getElapsedTime,
  loadDayCounter,
  saveDayCounter,
  type ElapsedTime,
} from "@/lib/day-counter"
import { getDailyQuote } from "@/lib/motivation"
import {
  formatRelapseDate,
  formatStreakBeforeRelapse,
  getRelapsesSorted,
  saveRelapse,
  type RelapseEntry,
} from "@/lib/relapse-log"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"

type TabId = "docs" | "blocking" | "home" | "experiences" | "profile"

interface Tab {
  id: TabId
  icon: React.ReactNode
  label: string
}

interface UserProfile {
  name: string
  reason: string
  motivation: string
  duration: string
  joinDate: string
  customQuestions: CustomQuestion[]
}

interface CustomQuestion {
  id: string
  question: string
  answer: string
}

interface BlockedSite {
  id: string
  url: string
  isLocked: boolean
  unlockQuestion: string
  unlockAnswer: string
}

interface Experience {
  id: string
  question: string
  answer: string
}

export function MobileApp() {
  const [activeTab, setActiveTab] = useState<TabId>("home")
  const [startDate, setStartDate] = useState<Date | null>(null)
  const [isRunning, setIsRunning] = useState(false)
  const [elapsed, setElapsed] = useState<ElapsedTime>({ days: 0, hours: 0, minutes: 0 })
  const [counterHydrated, setCounterHydrated] = useState(false)
  const [showRegistration, setShowRegistration] = useState(false)
  const [userProfile, setUserProfile] = useState<UserProfile | null>(null)

  const tickCounter = useCallback(() => {
    if (!startDate) return
    setElapsed(getElapsedTime(startDate))
  }, [startDate])

  useEffect(() => {
    const savedProfile = localStorage.getItem("userProfile")
    if (savedProfile) {
      setUserProfile(JSON.parse(savedProfile))
    } else {
      setShowRegistration(true)
    }

    const savedCounter = loadDayCounter()
    if (savedCounter?.isRunning) {
      const date = new Date(savedCounter.startDate)
      setStartDate(date)
      setIsRunning(true)
      setElapsed(getElapsedTime(date))
    }

    setCounterHydrated(true)
  }, [])

  useEffect(() => {
    if (!startDate || !isRunning) return
    tickCounter()
    const interval = setInterval(tickCounter, 1000)
    return () => clearInterval(interval)
  }, [startDate, isRunning, tickCounter])

  const startCounter = () => {
    const now = new Date()
    setStartDate(now)
    setIsRunning(true)
    setElapsed({ days: 0, hours: 0, minutes: 0 })
    saveDayCounter({ startDate: now.toISOString(), isRunning: true })
  }

  const resetCounter = (trigger: string) => {
    saveRelapse({
      trigger: trigger.trim(),
      occurredAt: new Date().toISOString(),
      streakDays: elapsed.days,
      streakHours: elapsed.hours,
      streakMinutes: elapsed.minutes,
    })
    setStartDate(null)
    setIsRunning(false)
    setElapsed({ days: 0, hours: 0, minutes: 0 })
    clearDayCounter()
  }

  const handleRegistration = (profile: UserProfile) => {
    const profileWithDate = { ...profile, joinDate: new Date().toISOString() }
    setUserProfile(profileWithDate)
    localStorage.setItem("userProfile", JSON.stringify(profileWithDate))
    setShowRegistration(false)
  }

  const tabs: Tab[] = [
    { id: "docs", icon: <FileText className="w-6 h-6" />, label: "Docs" },
    { id: "blocking", icon: <Shield className="w-6 h-6" />, label: "Blocage" },
    { id: "home", icon: <HomeIcon />, label: "Accueil" },
    { id: "experiences", icon: <Heart className="w-6 h-6" />, label: "Expériences" },
    { id: "profile", icon: <User className="w-6 h-6" />, label: "Profil" },
  ]

  if (showRegistration) {
    return <RegistrationScreen onComplete={handleRegistration} />
  }

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      {/* Header */}
      <header className="px-6 py-4 border-b border-border">
        <h1 className="text-lg font-medium text-center">
          {tabs.find(t => t.id === activeTab)?.label}
        </h1>
      </header>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto">
        {activeTab === "docs" && <DocumentationTab />}
        {activeTab === "blocking" && <BlockingTab />}
        {activeTab === "home" && (
          <HomeTab
            elapsed={elapsed}
            isRunning={isRunning}
            isHydrated={counterHydrated}
            userProfile={userProfile}
            onStart={startCounter}
            onReset={resetCounter}
          />
        )}
        {activeTab === "experiences" && <ExperiencesTab />}
        {activeTab === "profile" && <ProfileTab userProfile={userProfile} setUserProfile={setUserProfile} />}
      </main>

      {/* Bottom Navigation */}
      <nav className="border-t border-border bg-background pb-safe">
        <div className="flex justify-around items-center h-16">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex flex-col items-center justify-center w-full h-full transition-colors ${
                activeTab === tab.id
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-foreground/80"
              }`}
              aria-label={tab.label}
            >
              {tab.id === "home" ? (
                <div className={`p-3 rounded-full -mt-6 ${
                  activeTab === tab.id 
                    ? "bg-foreground text-background" 
                    : "bg-secondary text-foreground"
                }`}>
                  {tab.icon}
                </div>
              ) : (
                tab.icon
              )}
              <span className={`text-xs mt-1 ${tab.id === "home" ? "mt-2" : ""}`}>
                {tab.label}
              </span>
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}

function HomeIcon() {
  return (
    <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" />
      <polyline points="12 6 12 12 16 14" />
    </svg>
  )
}

function RegistrationScreen({ onComplete }: { onComplete: (profile: UserProfile) => void }) {
  const [step, setStep] = useState(0)
  const [profile, setProfile] = useState<UserProfile>({
    name: "",
    reason: "",
    motivation: "",
    duration: "",
    joinDate: "",
    customQuestions: [],
  })

  const questions = [
    { key: "name", question: "Comment t'appelles-tu ?", placeholder: "Ton prenom" },
    { key: "reason", question: "Pourquoi veux-tu arreter ?", placeholder: "Ex: Pour ma sante, ma famille..." },
    { key: "motivation", question: "Quelle est ta motivation personnelle ?", placeholder: "Ce qui te pousse a avancer..." },
    { key: "duration", question: "Combien de temps comptes-tu tenir ?", placeholder: "Ex: 30 jours, 1 an, pour toujours..." },
  ]

  const handleNext = () => {
    if (step < questions.length - 1) {
      setStep(step + 1)
    } else {
      onComplete(profile)
    }
  }

  const currentQuestion = questions[step]

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground p-6">
      <div className="flex-1 flex flex-col justify-center space-y-8">
        <div className="space-y-2">
          <p className="text-muted-foreground text-sm">Étape {step + 1} sur {questions.length}</p>
          <div className="w-full bg-secondary rounded-full h-1">
            <div 
              className="bg-foreground h-1 rounded-full transition-all"
              style={{ width: `${((step + 1) / questions.length) * 100}%` }}
            />
          </div>
        </div>

        <h2 className="text-2xl font-light">{currentQuestion.question}</h2>

        <input
          type="text"
          value={profile[currentQuestion.key as keyof UserProfile] as string || ""}
          onChange={(e) => setProfile({ ...profile, [currentQuestion.key]: e.target.value })}
          placeholder={currentQuestion.placeholder}
          className="w-full bg-transparent border-b border-border py-3 text-lg focus:outline-none focus:border-foreground transition-colors"
          autoFocus
        />

        <button
          onClick={handleNext}
          disabled={!(profile[currentQuestion.key as keyof UserProfile] as string)}
          className="w-full py-4 bg-foreground text-background rounded-full font-medium disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
        >
          {step < questions.length - 1 ? "Continuer" : "Terminer"}
        </button>
      </div>
    </div>
  )
}

function HomeTab({
  elapsed,
  isRunning,
  isHydrated,
  userProfile,
  onStart,
  onReset,
}: {
  elapsed: ElapsedTime
  isRunning: boolean
  isHydrated: boolean
  userProfile: UserProfile | null
  onStart: () => void
  onReset: (trigger: string) => void
}) {
  const [relapseDialogOpen, setRelapseDialogOpen] = useState(false)
  const [relapseTrigger, setRelapseTrigger] = useState("")
  const [relapses, setRelapses] = useState<RelapseEntry[]>([])
  const dailyQuote = getDailyQuote(userProfile)

  useEffect(() => {
    setRelapses(getRelapsesSorted())
  }, [])

  const refreshRelapses = () => setRelapses(getRelapsesSorted())

  const handleConfirmRelapse = () => {
    const trimmed = relapseTrigger.trim()
    if (!trimmed) return
    onReset(trimmed)
    refreshRelapses()
    setRelapseTrigger("")
    setRelapseDialogOpen(false)
  }

  const handleDialogChange = (open: boolean) => {
    setRelapseDialogOpen(open)
    if (!open) setRelapseTrigger("")
  }

  const userName = userProfile?.name
  const welcomeMessage = userName
    ? `Bonjour ${userName}, ${isRunning ? "continue comme ça." : "prêt à recommencer ?"}`
    : isRunning
      ? "Continue, tu es sur la bonne voie."
      : "Démarre ton compteur quand tu es prêt."

  return (
    <div className="flex flex-col w-full max-w-sm mx-auto px-6 py-8 pb-12 space-y-8">
      <div className="text-center space-y-8 w-full">
        <p className="text-sm text-muted-foreground">{welcomeMessage}</p>

        <div className="space-y-4">
          <p className="text-muted-foreground text-sm uppercase tracking-widest">
            {isRunning ? "Temps sans rechute" : "Compteur de jours"}
          </p>

          {!isHydrated ? (
            <p className="text-muted-foreground text-sm">Chargement...</p>
          ) : isRunning ? (
            <>
              <div className="relative inline-block">
                <span className="text-8xl font-light tabular-nums">{elapsed.days}</span>
                <span className="absolute -right-8 top-4 text-2xl text-muted-foreground">j</span>
              </div>
              <p className="text-2xl font-light tabular-nums text-muted-foreground">
                {String(elapsed.hours).padStart(2, "0")}h{" "}
                {String(elapsed.minutes).padStart(2, "0")}m
              </p>
            </>
          ) : (
            <div className="relative inline-block">
              <span className="text-8xl font-light tabular-nums">0</span>
              <span className="absolute -right-8 top-4 text-2xl text-muted-foreground">j</span>
            </div>
          )}
        </div>

        <div className="p-4 rounded-xl bg-card border border-border text-left">
          <p className="text-sm text-muted-foreground mb-2">Citation du jour</p>
          <p className="text-foreground leading-relaxed italic">&ldquo;{dailyQuote}&rdquo;</p>
          <p className="text-xs text-muted-foreground mt-3">
            Nouvelle citation chaque jour · inclut tes motivations personnelles
          </p>
        </div>

        {!isHydrated ? null : !isRunning ? (
          <button
            onClick={onStart}
            className="w-full max-w-xs px-8 py-3 bg-foreground text-background rounded-full font-medium transition-transform active:scale-95"
          >
            Démarrer le compteur
          </button>
        ) : (
          <div className="space-y-3 w-full max-w-xs mx-auto">
            <p className="text-muted-foreground text-sm">Compteur actif — sauvegardé localement</p>
            <button
              onClick={() => setRelapseDialogOpen(true)}
              className="w-full px-6 py-3 rounded-full text-sm font-medium border border-border text-muted-foreground hover:text-foreground hover:border-foreground transition-colors"
            >
              J&apos;ai rechuté
            </button>
          </div>
        )}
      </div>

      <RelapseJournal entries={relapses} />

      <Dialog open={relapseDialogOpen} onOpenChange={handleDialogChange}>
        <DialogContent showCloseButton className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Avant de réinitialiser</DialogTitle>
            <DialogDescription>
              Prends un instant pour identifier ce qui a déclenché ton impulsion. Cette note t&apos;aidera à mieux comprendre tes rechutes.
            </DialogDescription>
          </DialogHeader>
          <textarea
            value={relapseTrigger}
            onChange={(e) => setRelapseTrigger(e.target.value)}
            placeholder="Ex : ennui, stress au travail, scrolling tard le soir..."
            className="w-full min-h-[120px] rounded-lg bg-secondary px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none focus:ring-2 focus:ring-foreground/20 resize-none"
            autoFocus
          />
          <DialogFooter className="gap-2 sm:gap-2">
            <button
              type="button"
              onClick={() => handleDialogChange(false)}
              className="w-full sm:w-auto px-6 py-3 rounded-full border border-border text-sm hover:bg-secondary transition-colors"
            >
              Annuler
            </button>
            <button
              type="button"
              onClick={handleConfirmRelapse}
              disabled={!relapseTrigger.trim()}
              className="w-full sm:w-auto px-6 py-3 rounded-full text-sm font-medium bg-destructive text-destructive-foreground disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
            >
              Confirmer et remettre à zéro
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}

function RelapseJournal({ entries }: { entries: RelapseEntry[] }) {
  return (
    <section className="w-full text-left border-t border-border pt-8">
      <div className="flex items-center gap-2 mb-1">
        <BookOpen className="w-5 h-5 text-muted-foreground" />
        <h2 className="text-lg font-medium">Journal</h2>
      </div>
      <p className="text-sm text-muted-foreground mb-6">
        Historique de tes rechutes et de leurs déclencheurs
      </p>

      {entries.length === 0 ? (
        <div className="rounded-xl border border-dashed border-border p-6 text-center">
          <p className="text-sm text-muted-foreground">
            Aucune rechute enregistrée pour le moment.
          </p>
          <p className="text-xs text-muted-foreground mt-2">
            Chaque entrée apparaîtra ici après validation.
          </p>
        </div>
      ) : (
        <ol className="relative space-y-0">
          {entries.map((entry, index) => (
            <li
              key={entry.id}
              className="relative grid grid-cols-[auto_1fr] gap-x-4 pb-8 last:pb-0"
            >
              <div className="flex flex-col items-center">
                <span
                  className="mt-1.5 size-2.5 shrink-0 rounded-full bg-foreground ring-4 ring-background"
                  aria-hidden
                />
                {index < entries.length - 1 && (
                  <span className="w-px flex-1 bg-border min-h-[calc(100%-0.625rem)] mt-2" />
                )}
              </div>
              <article className="rounded-xl bg-card border border-border p-4 -mt-0.5">
                <time
                  dateTime={entry.occurredAt}
                  className="text-xs text-muted-foreground uppercase tracking-wide"
                >
                  {formatRelapseDate(entry.occurredAt)}
                </time>
                <p className="text-xs text-muted-foreground mt-1 mb-2">
                  Série avant rechute :{" "}
                  <span className="text-foreground font-medium tabular-nums">
                    {formatStreakBeforeRelapse(entry)}
                  </span>
                </p>
                <p className="text-xs text-muted-foreground mb-1">Déclencheur</p>
                <p className="text-sm text-foreground leading-relaxed">{entry.trigger}</p>
              </article>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

function DocumentationTab() {
  const sections = [
    {
      title: "Bienvenue",
      content: "Cette application vous aide à suivre vos objectifs et à rester motivé au quotidien."
    },
    {
      title: "Compteur de jours",
      content: "Le compteur central vous permet de suivre le nombre de jours depuis le début de votre objectif. Appuyez sur Démarrer pour commencer."
    },
    {
      title: "Blocage de sites",
      content: "Bloquez les sites web qui vous distraient. Pour les débloquer, vous devrez répondre à une question de vérification."
    },
    {
      title: "Expériences personnelles",
      content: "Partagez vos expériences en répondant à des questions. Ce mode peut être activé ou désactivé selon vos préférences."
    },
    {
      title: "Profil",
      content: "Consultez et modifiez vos informations personnelles ainsi que les paramètres de l'application."
    },
  ]

  return (
    <div className="p-6 space-y-4">
      <h2 className="text-2xl font-light">Documentation</h2>
      <p className="text-muted-foreground">Guide d'utilisation de l'application</p>
      
      <div className="space-y-3 mt-6">
        {sections.map((section, i) => (
          <div key={i} className="p-4 rounded-xl bg-card border border-border">
            <h3 className="font-medium mb-2">{section.title}</h3>
            <p className="text-sm text-muted-foreground">{section.content}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

function BlockingTab() {
  const [blockedSites, setBlockedSites] = useState<BlockedSite[]>([])
  const [newSiteUrl, setNewSiteUrl] = useState("")
  const [newQuestion, setNewQuestion] = useState("")
  const [newAnswer, setNewAnswer] = useState("")
  const [showAddForm, setShowAddForm] = useState(false)
  const [unlockingSite, setUnlockingSite] = useState<string | null>(null)
  const [unlockAttempt, setUnlockAttempt] = useState("")

  useEffect(() => {
    const saved = localStorage.getItem("blockedSites")
    if (saved) {
      setBlockedSites(JSON.parse(saved))
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("blockedSites", JSON.stringify(blockedSites))
  }, [blockedSites])

  const addSite = () => {
    if (newSiteUrl && newQuestion && newAnswer) {
      const newSite: BlockedSite = {
        id: Date.now().toString(),
        url: newSiteUrl,
        isLocked: true,
        unlockQuestion: newQuestion,
        unlockAnswer: newAnswer.toLowerCase(),
      }
      setBlockedSites([...blockedSites, newSite])
      setNewSiteUrl("")
      setNewQuestion("")
      setNewAnswer("")
      setShowAddForm(false)
    }
  }

  const attemptUnlock = (site: BlockedSite) => {
    if (unlockAttempt.toLowerCase() === site.unlockAnswer) {
      setBlockedSites(blockedSites.map(s => 
        s.id === site.id ? { ...s, isLocked: false } : s
      ))
      setUnlockingSite(null)
      setUnlockAttempt("")
    }
  }

  const relockSite = (id: string) => {
    setBlockedSites(blockedSites.map(s => 
      s.id === id ? { ...s, isLocked: true } : s
    ))
  }

  const deleteSite = (id: string) => {
    setBlockedSites(blockedSites.filter(s => s.id !== id))
  }

  return (
    <div className="p-6 space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-light">Blocage</h2>
          <p className="text-muted-foreground text-sm">Gérez vos sites bloqués</p>
        </div>
        <button
          onClick={() => setShowAddForm(!showAddForm)}
          className="p-2 rounded-full bg-foreground text-background"
        >
          <Plus className="w-5 h-5" />
        </button>
      </div>

      {showAddForm && (
        <div className="p-4 rounded-xl bg-card border border-border space-y-4">
          <h3 className="font-medium">Ajouter un site</h3>
          <input
            type="text"
            value={newSiteUrl}
            onChange={(e) => setNewSiteUrl(e.target.value)}
            placeholder="URL du site (ex: facebook.com)"
            className="w-full bg-secondary rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <input
            type="text"
            value={newQuestion}
            onChange={(e) => setNewQuestion(e.target.value)}
            placeholder="Question pour débloquer"
            className="w-full bg-secondary rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <input
            type="text"
            value={newAnswer}
            onChange={(e) => setNewAnswer(e.target.value)}
            placeholder="Réponse attendue"
            className="w-full bg-secondary rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none"
          />
          <button
            onClick={addSite}
            disabled={!newSiteUrl || !newQuestion || !newAnswer}
            className="w-full py-3 bg-foreground text-background rounded-lg font-medium disabled:opacity-50"
          >
            Bloquer ce site
          </button>
        </div>
      )}

      <div className="space-y-3">
        {blockedSites.length === 0 ? (
          <div className="text-center py-12 text-muted-foreground">
            <Shield className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>Aucun site bloqué</p>
            <p className="text-sm">Ajoutez un site pour commencer</p>
          </div>
        ) : (
          blockedSites.map((site) => (
            <div key={site.id} className="p-4 rounded-xl bg-card border border-border">
              {unlockingSite === site.id ? (
                <div className="space-y-3">
                  <p className="font-medium">{site.unlockQuestion}</p>
                  <input
                    type="text"
                    value={unlockAttempt}
                    onChange={(e) => setUnlockAttempt(e.target.value)}
                    placeholder="Votre réponse"
                    className="w-full bg-secondary rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => attemptUnlock(site)}
                      className="flex-1 py-2 bg-foreground text-background rounded-lg font-medium"
                    >
                      Valider
                    </button>
                    <button
                      onClick={() => { setUnlockingSite(null); setUnlockAttempt("") }}
                      className="px-4 py-2 border border-border rounded-lg"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${site.isLocked ? "bg-red-500" : "bg-green-500"}`} />
                    <span>{site.url}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {site.isLocked ? (
                      <button
                        onClick={() => setUnlockingSite(site.id)}
                        className="px-3 py-1 text-sm border border-border rounded-lg hover:bg-secondary"
                      >
                        Débloquer
                      </button>
                    ) : (
                      <button
                        onClick={() => relockSite(site.id)}
                        className="px-3 py-1 text-sm border border-border rounded-lg hover:bg-secondary"
                      >
                        Rebloquer
                      </button>
                    )}
                    <button
                      onClick={() => deleteSite(site.id)}
                      className="p-1 text-muted-foreground hover:text-foreground"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function ExperiencesTab() {
  const [isEnabled, setIsEnabled] = useState(false)
  const [experiences, setExperiences] = useState<Experience[]>([])
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editValue, setEditValue] = useState("")

  const defaultQuestions = [
    "Qu'est-ce qui vous a poussé à commencer ce parcours ?",
    "Quel a été votre plus grand défi jusqu'à présent ?",
    "Quelle victoire êtes-vous le plus fier ?",
    "Comment vous sentez-vous aujourd'hui ?",
    "Quel conseil donneriez-vous à quelqu'un qui débute ?",
  ]

  useEffect(() => {
    const savedEnabled = localStorage.getItem("experiencesEnabled")
    const savedExperiences = localStorage.getItem("experiences")
    
    if (savedEnabled) {
      setIsEnabled(JSON.parse(savedEnabled))
    }
    
    if (savedExperiences) {
      setExperiences(JSON.parse(savedExperiences))
    } else {
      const initial = defaultQuestions.map((q, i) => ({
        id: i.toString(),
        question: q,
        answer: "",
      }))
      setExperiences(initial)
    }
  }, [])

  useEffect(() => {
    localStorage.setItem("experiencesEnabled", JSON.stringify(isEnabled))
    localStorage.setItem("experiences", JSON.stringify(experiences))
  }, [isEnabled, experiences])

  const saveAnswer = (id: string, answer: string) => {
    setExperiences(experiences.map(e => 
      e.id === id ? { ...e, answer } : e
    ))
    setEditingId(null)
    setEditValue("")
  }

  const startEditing = (exp: Experience) => {
    setEditingId(exp.id)
    setEditValue(exp.answer)
  }

  return (
    <div className="p-6 space-y-4">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-light">Expériences</h2>
          <p className="text-muted-foreground text-sm">Partagez votre parcours</p>
        </div>
        <button
          onClick={() => setIsEnabled(!isEnabled)}
          className={`relative w-14 h-8 rounded-full transition-colors ${
            isEnabled ? "bg-foreground" : "bg-secondary"
          }`}
        >
          <div className={`absolute top-1 w-6 h-6 rounded-full transition-all ${
            isEnabled ? "right-1 bg-background" : "left-1 bg-muted-foreground"
          }`} />
        </button>
      </div>

      {!isEnabled ? (
        <div className="text-center py-12 text-muted-foreground">
          <Heart className="w-12 h-12 mx-auto mb-4 opacity-50" />
          <p>Mode expériences désactivé</p>
          <p className="text-sm">Activez le mode pour partager vos expériences</p>
        </div>
      ) : (
        <div className="space-y-3">
          {experiences.map((exp) => (
            <div key={exp.id} className="p-4 rounded-xl bg-card border border-border">
              <p className="font-medium mb-3">{exp.question}</p>
              
              {editingId === exp.id ? (
                <div className="space-y-3">
                  <textarea
                    value={editValue}
                    onChange={(e) => setEditValue(e.target.value)}
                    placeholder="Votre réponse..."
                    className="w-full bg-secondary rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none resize-none min-h-[100px]"
                    autoFocus
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => saveAnswer(exp.id, editValue)}
                      className="flex items-center gap-2 px-4 py-2 bg-foreground text-background rounded-lg font-medium"
                    >
                      <Check className="w-4 h-4" />
                      Sauvegarder
                    </button>
                    <button
                      onClick={() => { setEditingId(null); setEditValue("") }}
                      className="px-4 py-2 border border-border rounded-lg"
                    >
                      Annuler
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex justify-between items-start gap-4">
                  <p className="text-muted-foreground text-sm flex-1">
                    {exp.answer || "Non répondu"}
                  </p>
                  <button
                    onClick={() => startEditing(exp)}
                    className="p-2 text-muted-foreground hover:text-foreground"
                  >
                    <Edit2 className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function ProfileTab({ 
  userProfile, 
  setUserProfile 
}: { 
  userProfile: UserProfile | null
  setUserProfile: (profile: UserProfile | null) => void 
}) {
  const [showEditProfile, setShowEditProfile] = useState(false)
  const [showEditQuestions, setShowEditQuestions] = useState(false)
  const [editedProfile, setEditedProfile] = useState<UserProfile | null>(userProfile)
  const [newQuestionText, setNewQuestionText] = useState("")

  useEffect(() => {
    setEditedProfile(userProfile)
  }, [userProfile])

  const saveProfile = () => {
    if (editedProfile) {
      setUserProfile(editedProfile)
      localStorage.setItem("userProfile", JSON.stringify(editedProfile))
      setShowEditProfile(false)
    }
  }

  const addCustomQuestion = () => {
    if (newQuestionText && editedProfile) {
      const newQuestion: CustomQuestion = {
        id: Date.now().toString(),
        question: newQuestionText,
        answer: "",
      }
      const updatedProfile = {
        ...editedProfile,
        customQuestions: [...(editedProfile.customQuestions || []), newQuestion],
      }
      setEditedProfile(updatedProfile)
      setUserProfile(updatedProfile)
      localStorage.setItem("userProfile", JSON.stringify(updatedProfile))
      setNewQuestionText("")
    }
  }

  const updateCustomQuestion = (id: string, field: "question" | "answer", value: string) => {
    if (editedProfile) {
      const updatedQuestions = (editedProfile.customQuestions || []).map(q =>
        q.id === id ? { ...q, [field]: value } : q
      )
      const updatedProfile = { ...editedProfile, customQuestions: updatedQuestions }
      setEditedProfile(updatedProfile)
      setUserProfile(updatedProfile)
      localStorage.setItem("userProfile", JSON.stringify(updatedProfile))
    }
  }

  const deleteCustomQuestion = (id: string) => {
    if (editedProfile) {
      const updatedQuestions = (editedProfile.customQuestions || []).filter(q => q.id !== id)
      const updatedProfile = { ...editedProfile, customQuestions: updatedQuestions }
      setEditedProfile(updatedProfile)
      setUserProfile(updatedProfile)
      localStorage.setItem("userProfile", JSON.stringify(updatedProfile))
    }
  }

  const formatDate = (dateString: string) => {
    if (!dateString) return "Non defini"
    const date = new Date(dateString)
    return date.toLocaleDateString("fr-FR", { month: "long", year: "numeric" })
  }

  return (
    <div className="p-6 space-y-6">
      {/* User Name Header */}
      <div className="text-center py-4">
        <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mx-auto mb-4">
          <User className="w-10 h-10 text-muted-foreground" />
        </div>
        <h2 className="text-2xl font-light">{userProfile?.name || "Utilisateur"}</h2>
        <p className="text-muted-foreground text-sm">Membre depuis {formatDate(userProfile?.joinDate || "")}</p>
      </div>

      {/* User Info Section */}
      <div className="p-4 rounded-xl bg-card border border-border space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-medium">Informations personnelles</h3>
          <button
            onClick={() => setShowEditProfile(!showEditProfile)}
            className="p-2 text-muted-foreground hover:text-foreground"
          >
            <Edit2 className="w-4 h-4" />
          </button>
        </div>

        {showEditProfile ? (
          <div className="space-y-3">
            <div>
              <label className="text-sm text-muted-foreground">Nom</label>
              <input
                type="text"
                value={editedProfile?.name || ""}
                onChange={(e) => setEditedProfile(editedProfile ? { ...editedProfile, name: e.target.value } : null)}
                className="w-full bg-secondary rounded-lg px-4 py-3 mt-1 text-foreground focus:outline-none"
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Pourquoi veux-tu arreter ?</label>
              <input
                type="text"
                value={editedProfile?.reason || ""}
                onChange={(e) => setEditedProfile(editedProfile ? { ...editedProfile, reason: e.target.value } : null)}
                className="w-full bg-secondary rounded-lg px-4 py-3 mt-1 text-foreground focus:outline-none"
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Motivation personnelle</label>
              <input
                type="text"
                value={editedProfile?.motivation || ""}
                onChange={(e) => setEditedProfile(editedProfile ? { ...editedProfile, motivation: e.target.value } : null)}
                className="w-full bg-secondary rounded-lg px-4 py-3 mt-1 text-foreground focus:outline-none"
              />
            </div>
            <div>
              <label className="text-sm text-muted-foreground">Combien de temps comptes-tu tenir ?</label>
              <input
                type="text"
                value={editedProfile?.duration || ""}
                onChange={(e) => setEditedProfile(editedProfile ? { ...editedProfile, duration: e.target.value } : null)}
                className="w-full bg-secondary rounded-lg px-4 py-3 mt-1 text-foreground focus:outline-none"
              />
            </div>
            <button
              onClick={saveProfile}
              className="w-full py-3 bg-foreground text-background rounded-lg font-medium"
            >
              Sauvegarder
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-muted-foreground">Nom</span>
              <span>{userProfile?.name || "Non defini"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Raison</span>
              <span className="text-right max-w-[200px]">{userProfile?.reason || "Non defini"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Motivation</span>
              <span className="text-right max-w-[200px]">{userProfile?.motivation || "Non defini"}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-muted-foreground">Duree visee</span>
              <span>{userProfile?.duration || "Non defini"}</span>
            </div>
          </div>
        )}
      </div>

      {/* Custom Questions Section */}
      <div className="p-4 rounded-xl bg-card border border-border space-y-4">
        <div className="flex justify-between items-center">
          <h3 className="font-medium">Questions personnalisees</h3>
          <button
            onClick={() => setShowEditQuestions(!showEditQuestions)}
            className="p-2 text-muted-foreground hover:text-foreground"
          >
            {showEditQuestions ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          </button>
        </div>
        <p className="text-sm text-muted-foreground">
          Ajoutez des questions pour personnaliser votre experience
        </p>

        {showEditQuestions && (
          <div className="space-y-3 pt-2 border-t border-border">
            <input
              type="text"
              value={newQuestionText}
              onChange={(e) => setNewQuestionText(e.target.value)}
              placeholder="Nouvelle question..."
              className="w-full bg-secondary rounded-lg px-4 py-3 text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <button
              onClick={addCustomQuestion}
              disabled={!newQuestionText}
              className="w-full py-3 bg-foreground text-background rounded-lg font-medium disabled:opacity-50"
            >
              Ajouter la question
            </button>
          </div>
        )}

        {(userProfile?.customQuestions || []).length > 0 && (
          <div className="space-y-3 pt-2">
            {(userProfile?.customQuestions || []).map((q) => (
              <div key={q.id} className="p-3 bg-secondary rounded-lg space-y-2">
                <div className="flex justify-between items-start">
                  <input
                    type="text"
                    value={q.question}
                    onChange={(e) => updateCustomQuestion(q.id, "question", e.target.value)}
                    className="flex-1 bg-transparent text-sm font-medium focus:outline-none"
                  />
                  <button
                    onClick={() => deleteCustomQuestion(q.id)}
                    className="p-1 text-muted-foreground hover:text-foreground"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
                <input
                  type="text"
                  value={q.answer}
                  onChange={(e) => updateCustomQuestion(q.id, "answer", e.target.value)}
                  placeholder="Votre reponse..."
                  className="w-full bg-background rounded px-3 py-2 text-sm text-foreground placeholder:text-muted-foreground focus:outline-none"
                />
              </div>
            ))}
          </div>
        )}
      </div>
      
      {/* Settings */}
      <div className="space-y-2">
        {[
          { label: "Parametres", icon: <Settings className="w-5 h-5" /> },
          { label: "Aide", icon: <FileText className="w-5 h-5" /> },
        ].map((item, i) => (
          <button
            key={i}
            className="w-full flex items-center justify-between p-4 rounded-xl bg-card border border-border hover:bg-accent transition-colors"
          >
            <div className="flex items-center gap-4">
              <span className="text-muted-foreground">{item.icon}</span>
              <span>{item.label}</span>
            </div>
            <ChevronRight className="w-5 h-5 text-muted-foreground" />
          </button>
        ))}
      </div>
    </div>
  )
}
