"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { Play } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

const subscribe = () => () => {};

type Story = {
  id: number;
  name: string;
  grade: string;
  videoUrl: string;
  posterUrl: string;
  posterPosition?: string;
};

type Note = {
  id: number;
  name: string;
  grade: string;
  location: string;
  text: string;
  isParent?: boolean;
};

type ReelItem =
  | { kind: "video"; key: string; video: Story }
  | { kind: "note"; key: string; note: Note };

const videoTestimonials: Story[] = [
  {
    id: 1,
    name: "Vihan",
    grade: "11th Grade Student",
    videoUrl: "/assets/videos/vihan-testimonial.mp4",
    posterUrl: "/assets/videos/vihan-poster.jpg",
    posterPosition: "center bottom",
  },
  {
    id: 2,
    name: "Vivaan",
    grade: "11th Grade Student",
    videoUrl: "/assets/videos/vivaan-testimonial.mp4",
    posterUrl: "/assets/videos/vivaan-poster.jpg",
  },
  {
    id: 3,
    name: "Viswa",
    grade: "9th Grade Student",
    videoUrl: "/assets/videos/viswa-testimonial.mp4",
    posterUrl: "/assets/videos/viswa-poster.jpg",
  },
];

function StoryCard({
  video,
  instanceKey,
  playing,
  showVideo,
  loaded,
  onRequestPlay,
  onPause,
  onEnded,
  tabIndex,
}: {
  video: Story;
  instanceKey: string;
  playing: boolean;
  showVideo: boolean;
  loaded: boolean;
  onRequestPlay: () => void;
  onPause: () => void;
  onEnded: () => void;
  tabIndex?: number;
}) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const element = videoRef.current;
    if (!element || !loaded) return;
    if (!element.getAttribute("src")) {
      element.preload = "none";
      element.src = video.videoUrl;
    }
    if (!playing || !element.paused) return;
    void element.play().catch(() => {
      onPause();
    });
  }, [loaded, onPause, playing, video.videoUrl]);

  return (
    <article className="me-pin">
      <Binder />
      <div className="me-pin-video">
        {!loaded ? (
          <Image
            src={video.posterUrl}
            alt=""
            fill
            className="object-cover"
            style={{ objectPosition: video.posterPosition }}
            sizes="(max-width: 767px) 80vw, 240px"
          />
        ) : null}
        {showVideo && loaded ? (
          <video
            id={`video-${instanceKey}`}
            ref={videoRef}
            className="h-full w-full bg-[#23252b] object-cover"
            controls
            playsInline
            preload="none"
            poster={video.posterUrl}
            aria-label={`${video.name}'s student story`}
            onPause={onPause}
            onEnded={onEnded}
          />
        ) : null}
        {playing ? null : (
          <button
            type="button"
            onClick={onRequestPlay}
            className="me-pin-play"
            tabIndex={tabIndex}
            aria-label={`Play ${video.name}'s story`}
          >
            <span>
              <Play className="ml-0.5 h-3.5 w-3.5" aria-hidden />
            </span>
            <b>{video.name}</b>
          </button>
        )}
      </div>
      <div className="me-pin-cap">
        <b>{video.name}</b>
        <small>{video.grade}</small>
      </div>
    </article>
  );
}

function OpenSlot() {
  return (
    <article className="me-pin me-pin-slot" aria-label="Story coming soon">
      <Binder />
    </article>
  );
}

function OpenSeat({ href }: { href: string }) {
  return (
    <Link href={href} className="me-pin me-pin-seat">
      <Binder />
      <p>Your story could be next.</p>
      <span>Start with the Scholarship Test.</span>
    </Link>
  );
}

function Binder() {
  return (
    <svg
      className="me-binder"
      width="52"
      height="50"
      viewBox="0 0 58 56"
      aria-hidden="true"
    >
      <path
        d="M17 26 C14 10, 20 2, 29 2 C38 2, 44 10, 41 26"
        fill="none"
        stroke="#b8bdc4"
        strokeWidth="2.6"
      />
      <path d="M8 24 h42 l-5 24 h-32 z" fill="#1f2126" />
      <path d="M8 24 h42 l-1.2 5 h-39.6z" fill="#3b3e46" />
    </svg>
  );
}

function quoteScale(text: string) {
  if (text.length > 240) return "quote-stage--long";
  if (text.length > 150) return "quote-stage--medium";
  return "quote-stage--short";
}

function NoteCard({ note }: { note: Note }) {
  return (
    <article className={`me-pin me-pin-note ${quoteScale(note.text)}`}>
      <Binder />
      <blockquote>{note.text}</blockquote>
      <p className="me-pin-by">
        <b>{note.name}</b> · {note.grade} · {note.location}
      </p>
    </article>
  );
}

const writtenTestimonials: Note[] = [
  {
    id: 1,
    name: "Akshaj Atluri",
    grade: "Grade 8",
    location: "US",
    text: "Chirag is an awesome tutor. He always takes time to explain concepts I struggle with, and he always has a seemingly endless amount of practice questions. MathEncode is streamlined and helped me find the course I wanted to take, whether it be for concepts I didn't know, or practice problems to solve.",
  },
  {
    id: 2,
    name: "Aarya Evani",
    grade: "Grade 8",
    location: "US",
    text: "I have been learning from MathEncode from last 4 years, taught by Chirag Sir. He is very nice and kind and he has helped me a lot.",
  },
  {
    id: 3,
    name: "Eashan Jha",
    grade: "Grade 10",
    location: "US",
    text: "Chirag is a great teacher. While learning a new topic, he provides a brief in advance about the terms used in that particular topic so as to make me familiar with the topic.",
  },
];

const storyReel: ReelItem[] = (() => {
  const items: ReelItem[] = [];
  const count = Math.max(videoTestimonials.length, writtenTestimonials.length);
  for (let index = 0; index < count; index++) {
    const video = videoTestimonials[index];
    const note = writtenTestimonials[index];
    if (video) items.push({ kind: "video", key: `video-${video.id}`, video });
    if (note) items.push({ kind: "note", key: `note-${note.id}`, note });
  }
  return items;
})();
const openSlots = Math.max(0, 9 - storyReel.length);

const Testimonial = ({
  diagnosticHref = "/courses#diagnostic",
}: {
  diagnosticHref?: string;
}) => {
  const [playingVideo, setPlayingVideo] = useState<string | null>(null);
  const [loadedIds, setLoadedIds] = useState<string[]>([]);
  // Playback-speed extensions rewrite <video> in the server HTML before
  // hydration (PlayBackRatePanelYPSC). Mount the player only on the client.
  const showVideos = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );

  const requestPlay = (instanceKey: string) => {
    const root = document.getElementById("testimonials");
    root?.querySelectorAll("video").forEach((node) => {
      if (!(node instanceof HTMLVideoElement)) return;
      if (node.id !== `video-${instanceKey}` && !node.paused) node.pause();
    });
    setLoadedIds((current) =>
      current.includes(instanceKey) ? current : [...current, instanceKey],
    );
    setPlayingVideo(instanceKey);
  };

  const handleVideoPause = (instanceKey: string) => {
    setPlayingVideo((current) => (current === instanceKey ? null : current));
  };

  return (
    <section id="testimonials" className="me-stories">
      <div className="me-stories-head">
        <div>
          <p className="me-kicker">Success stories</p>
          <h2>
            Students, in their <em>own words.</em>
          </h2>
        </div>
        <p>Video stories and notes from students who study with us.</p>
      </div>
      <div className="me-wall">
        {storyReel.map((item) => {
          if (item.kind === "video") {
            return (
              <StoryCard
                key={item.key}
                instanceKey={item.key}
                video={item.video}
                playing={playingVideo === item.key}
                showVideo={showVideos}
                loaded={loadedIds.includes(item.key)}
                onRequestPlay={() => requestPlay(item.key)}
                onPause={() => handleVideoPause(item.key)}
                onEnded={() => handleVideoPause(item.key)}
              />
            );
          }
          return <NoteCard key={item.key} note={item.note} />;
        })}
        {Array.from({ length: openSlots }, (_, index) => (
          <OpenSlot key={`open-${index}`} />
        ))}
        <OpenSeat href={diagnosticHref} />
      </div>
      <div className="me-stories-foot">
        <span>Every note and video is from a real MathEncode student.</span>
        <Link
          href={diagnosticHref}
          className="public-button public-button--orange"
        >
          Take the Scholarship Test <span aria-hidden="true">→</span>
        </Link>
      </div>
    </section>
  );
};

export default Testimonial;
