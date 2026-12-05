import { useState, useEffect } from "react";
import { apiUrl } from "../api/config";

type NewsCategory = "AI" | "IT_COMPANY" | "GAME";
type NewsTab = NewsCategory;

interface News {
    id: number;
    title: string;
    category: NewsCategory;
    publishedAt: string;
    imageUrl: string | null;
    newsUrl: string;
}

const categories: { label: string; value: NewsTab }[] = [
    { label: "AI", value: "AI" },
    { label: "IT기업", value: "IT_COMPANY" },
    { label: "게임", value: "GAME" },
];

// 카테고리별 IT News 목록 조회
async function fetchITNews(
    category: NewsCategory,
    signal?: AbortSignal
): Promise<News[]> {
    const response = await fetch(
        apiUrl(`/api/it-news?category=${category}`),
        { signal }
    );

    if (!response.ok) {
        throw new Error("IT News 목록 조회에 실패했습니다.");
    }

    return response.json();
}

// 기사 게시 시간 표시
function formatRelativeDate(publishedAt: string): string {
    const publishedDate = new Date(publishedAt);
    const diff = Date.now() - publishedDate.getTime();

    if (Number.isNaN(diff) || diff < 0) {
        return "방금 전";
    }

    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);

    if (minutes < 1) return "방금 전";
    if (minutes < 60) return `${minutes}분 전`;
    if (hours < 24) return `${hours}시간 전`;

    return `${days}일 전`;
}

export default function ItNews() {

    // 현재 선택된 카테고리
    const [activeTab, setActiveTab] = useState<NewsTab>("AI");

    // IT News 목록
    const [newsList, setNewsList] = useState<News[]>([]);

    // 로딩 상태
    const [isLoading, setIsLoading] = useState(true);

    // 오류 메시지
    const [message, setMessage] = useState("");

    // 카테고리 변경 시 뉴스 목록 조회
    useEffect(() => {
        const controller = new AbortController();

        setIsLoading(true);
        setMessage("");
        setNewsList([]);

        fetchITNews(activeTab, controller.signal)
            .then((data) => {
                if (!controller.signal.aborted) {
                    setNewsList(data);
                }
            })
            .catch((error) => {
                if (!controller.signal.aborted) {
                    console.error("IT News 조회 오류:", error);
                    setMessage("뉴스 목록을 불러오지 못했습니다.");
                }
            })
            .finally(() => {
                if (!controller.signal.aborted) {
                    setIsLoading(false);
                }
            });

        return () => controller.abort();
    }, [activeTab]);

    return (
        <section className="bg-[#F8F3F0] py-20">
            <div className="mx-auto max-w-6xl px-6">

                {/* 헤더 */}
                <div className="mb-10 flex flex-wrap items-end justify-between gap-4">
                    <div>
                        <h2 className="text-3xl font-semibold tracking-wider text-[#014BAA]">
                            IT NEWS
                        </h2>
                    </div>
                </div>

                {/* 카테고리 탭 */}
                <div className="mb-10 border-b border-[#014BAA]/15 pb-5">
                    <div className="flex flex-wrap items-end justify-between gap-3">

                        {/* 카테고리 버튼 */}
                        <div
                            className="flex flex-wrap gap-3"
                            role="group"
                            aria-label="뉴스 카테고리"
                        >
                            {categories.map((category) => {
                                const isActive = activeTab === category.value;

                                return (
                                    <button
                                        key={category.value}
                                        type="button"
                                        onClick={() => {
                                            if (activeTab !== category.value) {
                                                setIsLoading(true);
                                                setNewsList([]);
                                                setMessage("");
                                                setActiveTab(category.value);
                                            }
                                        }}
                                        aria-pressed={isActive}
                                        className={`rounded-md border border-[#014BAA] px-3 py-1 text-sm text-[#014BAA] transition hover:bg-[#014BAA] hover:text-white ${
                                            isActive ? "bg-[#014BAA] !text-white" : ""
                                        }`}
                                    >
                                        {category.label}
                                    </button>
                                );
                            })}
                        </div>

                        {/* 뉴스 출처 */}
                        <span className="text-xs text-[#014BAA]/50">
                            Daum IT/과학
                        </span>
                    </div>
                </div>

                {/* 스켈레톤 로딩 UI */}
                {isLoading && (
                    <div
                        className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3"
                        role="status"
                        aria-label="뉴스를 불러오는 중입니다."
                    >
                        {Array.from({ length: 12 }, (_, index) => (
                        <div
                            key={index}
                            className="motion-safe:animate-pulse"
                            aria-hidden="true"
                        >
                            {/* 대표 이미지 영역 */}
                            <div className="aspect-[16/10] w-full rounded-xl bg-[#E5E7EB]" />

                            {/* 제목 영역 */}
                            <div className="mt-2 space-y-2">
                                <div className="h-4 w-full rounded bg-[#E5E7EB]" />
                                <div className="h-4 w-3/4 rounded bg-[#E5E7EB]" />
                            </div>

                            {/* 날짜 영역 */}
                            <div className="mt-3 h-3 w-1/3 rounded bg-[#E5E7EB]" />
                        </div>
                    ))}
                </div>
            )}

                {/* 오류 메시지 */}
                {!isLoading && message && (
                    <p className="py-20 text-center text-sm text-[#014BAA]">
                        {message}
                    </p>
                )}

                {/* 뉴스 목록이 없는 경우 */}
                {!isLoading && !message && newsList.length === 0 && (
                    <p className="py-20 text-center text-sm text-[#014BAA]/50">
                        등록된 뉴스가 없습니다.
                    </p>
                )}

                {/* 뉴스 카드 */}
                {!isLoading && !message && (
                    <div className="grid grid-cols-1 gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
                        {newsList
                            .filter((news) => news.category === activeTab)
                            .map((news) => (
                                <a
                                    key={news.id}
                                    href={news.newsUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="group block rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#014BAA]"
                                >

                                    {/* 이미지 영역 */}
                                    <div className="aspect-[16/10] w-full overflow-hidden rounded-xl bg-[#E5E7EB]">
                                        {news.imageUrl && (
                                            <img
                                                src={news.imageUrl}
                                                alt=""
                                                loading="lazy"
                                                className="h-full w-full object-cover"
                                            />
                                        )}
                                    </div>

                                    {/* 제목 */}
                                    <h3 className="mt-2 line-clamp-2 text-base font-semibold leading-relaxed text-[#475569]">
                                        {news.title}
                                    </h3>

                                    {/* 날짜 및 상대 시간 */}
                                    <time
                                        dateTime={news.publishedAt}
                                        className="mt-2 block text-xs text-gray-400"
                                    >
                                        {formatRelativeDate(news.publishedAt)}
                                        {" · "}
                                        {new Date(news.publishedAt)
                                            .toLocaleDateString("ko-KR", {
                                                year: "numeric",
                                                month: "2-digit",
                                                day: "2-digit",
                                                timeZone: "Asia/Seoul",
                                            })
                                            .replace(/\.\s*/g, ".")
                                            .replace(/\.$/, "")}
                                    </time>
                                </a>
                            ))}
                    </div>
                )}
            </div>
        </section>
    );
}