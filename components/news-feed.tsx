import { useState, useEffect } from "react"
import { Calendar, RefreshCw, MessageSquare, ExternalLink, Building2, Newspaper } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea } from "@/components/ui/scroll-area"
import { toast } from "sonner"

interface NewsItem {
    id: string
    title: string
    summary: string
    source: string
    date: string
    url: string
    tags: string[]
    imageUrl?: string
    priority: "high" | "medium" | "low"
    category: "New Tools" | "Company News" | "Industry Analysis" | "Regulation"
}

// Mock data based on the screenshot
const MOCK_NEWS: NewsItem[] = [
    {
        id: "1",
        title: "Meta Releases Llama 4 Multimodal API with Real-Time Vision Processing",
        summary: "Meta has launched the Llama 4 Multimodal API, offering developers access to advanced vision-language capabilities with sub-100ms latency for real-time applications. The API supports video understanding, 3D scene analysis, and can process multiple input modalities simultaneously. Early benchmarks show significant improvements over previous models in complex reasoning tasks.",
        source: "TechCrunch",
        date: "2026-01-28",
        url: "#",
        tags: ["Meta", "Llama 4", "multimodal"],
        priority: "high",
        category: "New Tools"
    },
    {
        id: "2",
        title: "Anthropic Unveils Claude Coder: Autonomous Software Development Agent",
        summary: "Anthropic has announced Claude Coder, a specialized version of its flagship model designed specifically for end-to-end software development. The agent can plan, write, test, and deploy complex applications with minimal human oversight.",
        source: "Hacker News",
        date: "2026-01-28",
        url: "#",
        tags: ["Anthropic", "Claude", "Agents"],
        priority: "high",
        category: "New Tools"
    },
    {
        id: "3",
        title: "OpenAI Acquires Robotics Startup Dexterity for $2.8 Billion",
        summary: "OpenAI has completed its largest acquisition to date, purchasing robotic manipulation company Dexterity to accelerate development of embodied AI systems. Dexterity's advanced robotic hands and manipulation algorithms will be integrated with OpenAI's language models to create more capable physical AI agents.",
        source: "Bloomberg",
        date: "2026-01-28",
        url: "#",
        tags: ["OpenAI", "Robotics", "Acquisition"],
        priority: "high",
        category: "Company News"
    },
    {
        id: "4",
        title: "Google DeepMind Solves Protein Folding at Atomic Scale",
        summary: "AlphaFold 4 expands its capabilities to predict protein-ligand interactions with unprecedented accuracy, opening new pathways for drug discovery.",
        source: "Nature",
        date: "2026-01-28",
        url: "#",
        tags: ["DeepMind", "AlphaFold", "Biotech"],
        priority: "medium",
        category: "Company News"
    }
]

export function NewsFeed() {
    const [news, setNews] = useState<NewsItem[]>(MOCK_NEWS)
    const [loading, setLoading] = useState(false)
    const [newsDate, setNewsDate] = useState<string>("Wednesday, January 28, 2026")
    const [shortDate, setShortDate] = useState<string>("Jan 28, 2026")

    // Set initial date safely on mount to match current time or keep mock date until fetch
    useEffect(() => {
        // We start with the mock date to match the screenshot initially
        // But we can update it if we fetch real data
    }, [])

    const handleFetchNews = async () => {
        setLoading(true)
        try {
            const response = await fetch("/api/news")
            if (!response.ok) {
                throw new Error("Failed to fetch news")
            }

            const data = await response.json()

            if (data.stories && Array.isArray(data.stories)) {
                setNews(data.stories)

                // Update dates if returned from API, otherwise use current date
                if (data.date) {
                    setNewsDate(data.date)
                    // Try to parse short date
                    try {
                        const dateObj = new Date(data.date)
                        // If date parsing fails (e.g. "Wednesday..."), stick to what we have or parse manually
                        if (!isNaN(dateObj.getTime())) {
                            setShortDate(dateObj.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }))
                        } else {
                            // Fallback: just use today's date formatted
                            setShortDate(new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }))
                        }
                    } catch (e) {
                        setShortDate(new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }))
                    }
                }

                toast.success(`Found ${data.stories.length} new AI stories`)
            }
        } catch (error) {
            console.error("News fetch error:", error)
            toast.error("Failed to fetch fresh news. Using cached data.")
        } finally {
            setLoading(false)
        }
    }

    const mainStories = news.filter(item => item.priority === "high" || item.category === "New Tools")
    const companyNews = news.filter(item => item.category === "Company News" && item.priority !== "high")
    // If company news is empty (because all are high priority), put remaining stories there
    const sidebarNews = companyNews.length > 0 ? companyNews : news.filter(item => !mainStories.includes(item))

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-in fade-in duration-500">
            <div className="flex items-center justify-between mb-8">
                <div className="text-xs font-medium text-muted-foreground tracking-widest uppercase">
                    Your Daily AI Briefing
                </div>
                <div className="flex items-center gap-2">
                    <Badge variant="outline" className="h-8 px-3 gap-2 font-normal text-muted-foreground">
                        <Calendar className="size-3.5" />
                        {shortDate}
                    </Badge>
                    <Button
                        variant="outline"
                        size="sm"
                        onClick={handleFetchNews}
                        disabled={loading}
                    >
                        <RefreshCw className={`size-3.5 mr-2 ${loading ? "animate-spin" : ""}`} />
                        Fetch Today's News
                    </Button>
                    <Button variant="outline" size="sm">
                        <MessageSquare className="size-3.5 mr-2" />
                        Ask AI
                    </Button>
                </div>
            </div>

            <div className="text-center mb-16 space-y-2">
                <h1 className="text-6xl font-serif font-medium text-foreground tracking-tight">
                    The AI Chronicle
                </h1>
                <p className="text-lg text-muted-foreground font-serif italic">
                    {newsDate}
                </p>
                <div className="w-full h-px bg-border mt-8" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
                {/* Main Content - Left Column */}
                <div className="lg:col-span-8 space-y-12">
                    <div className="flex items-center gap-4 mb-8">
                        <h2 className="text-sm font-semibold tracking-widest text-muted-foreground uppercase">
                            Top Stories
                        </h2>
                        <div className="h-px bg-border flex-1" />
                    </div>

                    <div className="space-y-12">
                        {mainStories.map((story) => (
                            <article key={story.id} className="group">
                                <div className="flex items-center gap-3 mb-3">
                                    <Badge variant="secondary" className="rounded-sm text-xs font-normal">
                                        <Newspaper className="size-3 mr-1" />
                                        {story.category}
                                    </Badge>
                                    {story.priority === "high" && (
                                        <Badge variant="default" className="rounded-sm text-xs bg-primary/20 text-primary hover:bg-primary/30 border-none">
                                            Important
                                        </Badge>
                                    )}
                                </div>

                                <h3 className="text-3xl font-serif font-medium text-foreground mb-4 group-hover:text-primary transition-colors leading-tight">
                                    <a href={story.url} target="_blank" rel="noopener noreferrer" className="focus:outline-none">
                                        {story.title}
                                    </a>
                                </h3>

                                <p className="text-lg text-muted-foreground leading-relaxed mb-4">
                                    {story.summary}
                                </p>

                                <div className="flex items-center justify-between">
                                    <a
                                        href={story.url}
                                        target="_blank" rel="noopener noreferrer"
                                        className="text-sm font-medium text-muted-foreground hover:text-foreground inline-flex items-center gap-1"
                                    >
                                        {story.source}
                                        <ExternalLink className="size-3" />
                                    </a>
                                    <div className="flex gap-2">
                                        {story.tags.map(tag => (
                                            <span key={tag} className="text-xs px-2 py-1 bg-secondary rounded text-muted-foreground">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </article>
                        ))}
                    </div>
                </div>

                {/* Sidebar - Right Column */}
                <div className="lg:col-span-4 space-y-10">
                    <div>
                        <div className="flex items-center gap-3 mb-6">
                            <Building2 className="size-5 text-amber-500" />
                            <h2 className="text-xl font-serif font-medium text-foreground">
                                Company News
                                <span className="ml-2 text-sm text-muted-foreground font-sans font-normal">
                                    ({sidebarNews.length})
                                </span>
                            </h2>
                        </div>

                        <div className="space-y-8 bg-secondary/30 p-6 rounded-xl border border-border/50">
                            {sidebarNews.map((story) => (
                                <article key={story.id} className="group">
                                    <div className="flex items-center gap-2 mb-2">
                                        <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                                            {story.category}
                                        </span>
                                        {story.priority === "high" && (
                                            <Badge variant="outline" className="h-5 text-[10px] px-1 border-primary/20 text-primary">
                                                Important
                                            </Badge>
                                        )}
                                    </div>

                                    <h3 className="text-xl font-serif font-medium text-foreground mb-2 group-hover:text-primary transition-colors">
                                        <a href={story.url} target="_blank" rel="noopener noreferrer">
                                            {story.title}
                                        </a>
                                    </h3>

                                    <p className="text-sm text-muted-foreground leading-relaxed mb-3 line-clamp-4">
                                        {story.summary}
                                    </p>

                                    <div className="flex items-center gap-2 flex-wrap">
                                        {story.tags.map(tag => (
                                            <span key={tag} className="text-[10px] px-1.5 py-0.5 bg-background border border-border rounded text-muted-foreground">
                                                {tag}
                                            </span>
                                        ))}
                                    </div>
                                </article>
                            ))}

                            {sidebarNews.length === 0 && (
                                <p className="text-sm text-muted-foreground italic">No other company news today.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
