import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Search, X } from "lucide-react";
import { api, USE_MOCK } from "../api";

const PAGE_SIZE = 20;
const filters = [
  ["all", "All Images"],
  ["with_detections", "Images with Detections"],
  ["no_detections", "No Detections"],
  ["failed", "Failed Images"],
];

function GalleryImage({ jobId, image, size, className }) {
  const [source, setSource] = useState("");
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let objectUrl = "";

    api
      .getJobGalleryImage(jobId, image.index, size)
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        if (cancelled) {
          URL.revokeObjectURL(objectUrl);
        } else {
          setSource(objectUrl);
        }
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [image.index, jobId, size]);

  if (failed) {
    return (
      <div
        className={`${className} flex items-center justify-center bg-slate-100 px-4 text-center text-sm text-slate-500`}
        role="img"
        aria-label={`${image.filename}: annotated image unavailable`}
      >
        Annotated image unavailable
      </div>
    );
  }

  if (!source) {
    return (
      <div
        className={`${className} animate-pulse bg-slate-100`}
        role="status"
        aria-label={`Loading ${image.filename}`}
      />
    );
  }

  return (
    <img
      src={source}
      alt={`${image.filename} annotated result`}
      className={className}
    />
  );
}

function statusStyle(status) {
  if (status === "failed") {
    return {
      label: "Failed",
      className: "bg-red-50 text-red-700",
      dotClassName: "bg-red-500",
    };
  }
  if (status === "with_detections") {
    return {
      label: "Detections",
      className: "bg-violet-50 text-violet-700",
      dotClassName: "bg-violet-500",
    };
  }
  return {
    label: "No detections",
    className: "bg-slate-100 text-slate-600",
    dotClassName: "bg-slate-400",
  };
}

function formatConfidence(value) {
  const confidence = Number(value);
  return Number.isFinite(confidence) ? `${(confidence * 100).toFixed(1)}%` : "—";
}

function formatBox(box) {
  if (!Array.isArray(box) || box.length !== 4) return "Not available";
  return `[${box
    .map((coordinate) => {
      const number = Number(coordinate);
      return Number.isFinite(number) ? number.toFixed(2) : "—";
    })
    .join(", ")}]`;
}

function ResultsGallery({ jobId }) {
  const [gallery, setGallery] = useState(null);
  const [loading, setLoading] = useState(!USE_MOCK);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [filter, setFilter] = useState("all");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedImage, setSelectedImage] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(
      () => setDebouncedSearch(search.trim()),
      250,
    );
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (USE_MOCK) return undefined;

    let cancelled = false;
    api
      .getJobGallery(jobId, {
        page,
        limit: PAGE_SIZE,
        filter,
        search: debouncedSearch,
      })
      .then((data) => {
        if (!cancelled) setGallery(data);
      })
      .catch((galleryError) => {
        if (!cancelled) {
          setError(galleryError.message || "Unable to load the results gallery.");
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedSearch, filter, jobId, page, retryCount]);

  useEffect(() => {
    if (!selectedImage) return undefined;
    function handleKeyDown(event) {
      if (event.key === "Escape") setSelectedImage(null);
    }
    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [selectedImage]);

  if (USE_MOCK) {
    return (
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <h2 className="text-lg font-bold text-slate-900">Results Gallery</h2>
        <p className="mt-2 text-sm text-slate-500">
          Annotated image previews are available for completed jobs in real
          inference mode.
        </p>
      </section>
    );
  }

  const images = gallery?.items || [];
  const total = gallery?.total || 0;
  const pages = gallery?.pages || 0;

  return (
    <>
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="text-lg font-bold text-slate-900">Results Gallery</h2>
            <p className="mt-2 text-sm text-slate-500">
              Browse annotated images and inspect their detections.
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="relative">
              <span className="sr-only">Search filenames</span>
              <Search
                size={16}
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => {
                  const value = event.target.value;
                  if (value.trim() !== debouncedSearch) {
                    setLoading(true);
                    setError("");
                    setPage(1);
                  }
                  setSearch(value);
                }}
                placeholder="Search filenames"
                className="w-full rounded-lg border border-slate-200 py-2 pl-9 pr-3 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              />
            </label>
            <label>
              <span className="sr-only">Filter images</span>
              <select
                value={filter}
                onChange={(event) => {
                  setLoading(true);
                  setError("");
                  setFilter(event.target.value);
                  setPage(1);
                }}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-700 outline-none focus:border-violet-400 focus:ring-2 focus:ring-violet-100"
              >
                {filters.map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
          </div>
        </div>

        {error && (
          <div
            className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg bg-red-50 px-4 py-3"
            role="alert"
          >
            <p className="text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={() => {
                setLoading(true);
                setError("");
                setRetryCount((count) => count + 1);
              }}
              className="text-sm font-semibold text-red-700 underline"
            >
              Try again
            </button>
          </div>
        )}

        {loading && (
          <p className="py-12 text-center text-sm text-slate-500" role="status">
            Loading gallery…
          </p>
        )}

        {!loading && !error && total === 0 && (
          <p className="py-12 text-center text-sm text-slate-500">
            No images match this filter.
          </p>
        )}

        {!loading && !error && total > 0 && (
          <>
            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {images.map((image) => {
                const indicator = statusStyle(image.status);
                return (
                  <button
                    key={image.index}
                    type="button"
                    onClick={() => setSelectedImage(image)}
                    aria-label={`Preview ${image.filename}`}
                    className="overflow-hidden rounded-xl border border-slate-200 bg-white text-left transition hover:-translate-y-0.5 hover:border-violet-300 hover:shadow-md focus:outline-none focus:ring-2 focus:ring-violet-500"
                  >
                    <GalleryImage
                      key={`${jobId}-${image.index}-thumbnail`}
                      jobId={jobId}
                      image={image}
                      size="thumbnail"
                      className="aspect-[4/3] w-full object-contain"
                    />
                    <span className="block p-3">
                      <span className="block truncate text-sm font-semibold text-slate-800">
                        {image.filename}
                      </span>
                      <span className="mt-2 flex items-center justify-between gap-2">
                        <span className="text-xs text-slate-500">
                          {image.detection_count}{" "}
                          {image.detection_count === 1 ? "detection" : "detections"}
                        </span>
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2 py-1 text-[11px] font-semibold ${indicator.className}`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${indicator.dotClassName}`}
                            aria-hidden="true"
                          />
                          {indicator.label}
                        </span>
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="mt-6 flex flex-col items-center justify-between gap-3 border-t border-slate-100 pt-4 sm:flex-row">
              <p className="text-xs text-slate-500">
                Showing {(page - 1) * PAGE_SIZE + 1}–
                {Math.min(page * PAGE_SIZE, total)} of {total} images
              </p>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  disabled={page <= 1 || loading}
                  onClick={() => {
                    setLoading(true);
                    setPage((current) => Math.max(1, current - 1));
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <ChevronLeft size={16} aria-hidden="true" />
                  Previous
                </button>
                <span className="text-sm text-slate-500">
                  Page {page} of {pages}
                </span>
                <button
                  type="button"
                  disabled={page >= pages || loading}
                  onClick={() => {
                    setLoading(true);
                    setPage((current) => current + 1);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                  <ChevronRight size={16} aria-hidden="true" />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {selectedImage && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-950/70 p-3 sm:p-6"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedImage(null);
          }}
        >
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="gallery-preview-title"
            className="max-h-[95vh] w-full max-w-5xl overflow-y-auto rounded-2xl bg-white p-4 shadow-2xl sm:p-6"
          >
            <div className="flex items-start justify-between gap-4">
              <div className="min-w-0">
                <h2
                  id="gallery-preview-title"
                  className="truncate text-lg font-bold text-slate-900"
                >
                  {selectedImage.filename}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  {selectedImage.detection_count}{" "}
                  {selectedImage.detection_count === 1 ? "detection" : "detections"}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedImage(null)}
                aria-label="Close preview"
                className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-800"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <GalleryImage
              key={`${jobId}-${selectedImage.index}-full`}
              jobId={jobId}
              image={selectedImage}
              size="full"
              className="mt-4 max-h-[60vh] w-full rounded-lg bg-slate-100 object-contain"
            />
            {selectedImage.status === "failed" ? (
              <p className="mt-4 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
                This image could not be processed.
              </p>
            ) : selectedImage.detections.length > 0 ? (
              <div className="mt-5 overflow-x-auto">
                <table className="w-full min-w-[36rem] text-left text-sm">
                  <thead>
                    <tr className="border-b border-slate-200 text-xs text-slate-400">
                      <th className="py-2 pr-3 font-medium">Class</th>
                      <th className="py-2 pr-3 font-medium">Confidence</th>
                      <th className="py-2 font-medium">Bounding box (x1, y1, x2, y2)</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedImage.detections.map((detection, index) => (
                      <tr
                        key={`${detection.class_id}-${index}`}
                        className="border-b border-slate-100"
                      >
                        <td className="py-2 pr-3 font-semibold text-slate-800">
                          {detection.class_name || `Class ${detection.class_id}`}
                        </td>
                        <td className="py-2 pr-3 text-slate-600">
                          {formatConfidence(detection.confidence)}
                        </td>
                        <td className="py-2 font-mono text-xs text-slate-600">
                          {formatBox(detection.box)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <p className="mt-4 text-sm text-slate-500">
                No detections were recorded for this image.
              </p>
            )}
          </section>
        </div>
      )}
    </>
  );
}

export default ResultsGallery;
