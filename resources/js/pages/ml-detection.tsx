import { Head } from '@inertiajs/react';
import {
    AlertTriangle,
    CheckCircle2,
    ImagePlus,
    RotateCcw,
    UploadCloud,
    XCircle,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import type { ChangeEvent, DragEvent, FormEvent } from 'react';

type DetectionReview = 'Awaiting Review' | 'Confirmed' | 'Rejected' | 'Manual Verification';

const illustrativeBoxes = [
    { id: 'SIM-01', left: '18%', top: '28%', width: '21%', height: '18%', label: 'Illustrative detection' },
    { id: 'SIM-02', left: '52%', top: '20%', width: '18%', height: '16%', label: 'Illustrative detection' },
    { id: 'SIM-03', left: '61%', top: '54%', width: '24%', height: '21%', label: 'Illustrative detection' },
];

export default function MLDetection() {
    const [imageUrl, setImageUrl] = useState<string | null>(null);
    const [fileName, setFileName] = useState('');
    const [isDragging, setIsDragging] = useState(false);
    const [isProcessing, setIsProcessing] = useState(false);
    const [hasResult, setHasResult] = useState(false);
    const [reviewStatus, setReviewStatus] = useState<DetectionReview>('Awaiting Review');

    useEffect(() => () => {
        if (imageUrl) URL.revokeObjectURL(imageUrl);
    }, [imageUrl]);

    const selectFile = (file?: File) => {
        if (!file || !file.type.startsWith('image/')) return;
        if (imageUrl) URL.revokeObjectURL(imageUrl);
        setImageUrl(URL.createObjectURL(file));
        setFileName(file.name);
        setHasResult(false);
        setReviewStatus('Awaiting Review');
    };

    const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
        selectFile(event.target.files?.[0]);
    };

    const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
        event.preventDefault();
        setIsDragging(false);
        selectFile(event.dataTransfer.files?.[0]);
    };

    const runSimulation = () => {
        if (!imageUrl) return;
        setIsProcessing(true);
        setHasResult(false);
        setReviewStatus('Awaiting Review');

        window.setTimeout(() => {
            setIsProcessing(false);
            setHasResult(true);
        }, 1400);
    };

    const reset = () => {
        if (imageUrl) URL.revokeObjectURL(imageUrl);
        setImageUrl(null);
        setFileName('');
        setIsProcessing(false);
        setHasResult(false);
        setReviewStatus('Awaiting Review');
    };

    const preventAndReview = (event: FormEvent, status: DetectionReview) => {
        event.preventDefault();
        setReviewStatus(status);
    };

    return (
        <>
            <Head title="ML Detection" />
            <div className="flex min-h-full flex-col gap-5 bg-[#F5F7FA] p-4 md:p-6">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#2878A5]">
                        Detection prototype
                    </p>
                    <h1 className="mt-1 text-2xl font-semibold text-[#263445]">
                        ML Fish Cage Detection
                    </h1>
                    <p className="mt-1 text-sm text-slate-500">
                        Upload and review a simulated fish cage detection workflow
                    </p>
                </div>

                <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-amber-900">
                    <AlertTriangle className="mt-0.5 size-5 shrink-0" />
                    <div>
                        <p className="text-sm font-semibold">
                            Prototype Simulation — ML Model Not Yet Connected
                        </p>
                        <p className="mt-0.5 text-xs text-amber-800">
                            Bounding boxes and detection counts are illustrative only and must not be treated as AI predictions.
                        </p>
                    </div>
                </div>

                <div className="grid gap-4 xl:grid-cols-[360px_minmax(0,1fr)]">
                    <aside className="space-y-4">
                        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                            <h2 className="font-semibold text-[#263445]">Upload Image</h2>
                            <label
                                onDragEnter={(event) => {
                                    event.preventDefault();
                                    setIsDragging(true);
                                }}
                                onDragOver={(event) => event.preventDefault()}
                                onDragLeave={() => setIsDragging(false)}
                                onDrop={handleDrop}
                                className={`mt-3 flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-4 text-center transition-colors ${
                                    isDragging
                                        ? 'border-[#20A39E] bg-[#20A39E]/5'
                                        : 'border-slate-200 bg-slate-50/60 hover:border-[#2878A5]'
                                }`}
                            >
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={handleFileChange}
                                    className="hidden"
                                />
                                {imageUrl ? (
                                    <>
                                        <CheckCircle2 className="size-7 text-emerald-500" />
                                        <p className="mt-2 max-w-full truncate text-sm font-medium text-[#263445]">
                                            {fileName}
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            Click or drop to replace
                                        </p>
                                    </>
                                ) : (
                                    <>
                                        <UploadCloud className="size-8 text-[#2878A5]" />
                                        <p className="mt-2 text-sm font-medium text-[#263445]">
                                            Drop an image here
                                        </p>
                                        <p className="mt-1 text-xs text-slate-500">
                                            or click to browse
                                        </p>
                                    </>
                                )}
                            </label>

                            <div className="mt-3 grid grid-cols-[1fr_auto] gap-2">
                                <button
                                    type="button"
                                    onClick={runSimulation}
                                    disabled={!imageUrl || isProcessing}
                                    className="h-10 rounded-lg bg-[#163A5F] px-3 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                                >
                                    {isProcessing ? 'Processing…' : 'Detect Fish Cages'}
                                </button>
                                <button
                                    type="button"
                                    onClick={reset}
                                    disabled={!imageUrl}
                                    className="flex size-10 items-center justify-center rounded-lg border border-slate-200 text-slate-500 disabled:cursor-not-allowed disabled:opacity-40"
                                    title="Reset"
                                >
                                    <RotateCcw className="size-4" />
                                </button>
                            </div>
                        </div>

                        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                            <h2 className="font-semibold text-[#263445]">Detection Results</h2>
                            {isProcessing ? (
                                <div className="mt-4 flex items-center gap-3 rounded-lg bg-slate-50 p-3">
                                    <span className="size-5 animate-spin rounded-full border-2 border-slate-300 border-t-[#2878A5]" />
                                    <div>
                                        <p className="text-sm font-medium text-[#263445]">Running simulation</p>
                                        <p className="text-xs text-slate-500">Generating illustrative results…</p>
                                    </div>
                                </div>
                            ) : hasResult ? (
                                <div className="mt-4 space-y-3">
                                    <div className="grid grid-cols-2 gap-3">
                                        <div className="rounded-lg bg-slate-50 p-3">
                                            <p className="text-xs text-slate-500">Illustrative detections</p>
                                            <p className="mt-1 text-2xl font-semibold text-[#263445]">3</p>
                                        </div>
                                        <div className="rounded-lg bg-slate-50 p-3">
                                            <p className="text-xs text-slate-500">Confidence</p>
                                            <p className="mt-1 text-sm font-semibold text-[#263445]">Not available</p>
                                        </div>
                                    </div>
                                    <div>
                                        <p className="text-xs text-slate-500">Review status</p>
                                        <p className="mt-1 text-sm font-semibold text-[#263445]">{reviewStatus}</p>
                                    </div>
                                </div>
                            ) : (
                                <p className="mt-4 text-sm leading-relaxed text-slate-500">
                                    Upload an image and run the simulation to display illustrative review results.
                                </p>
                            )}
                        </div>
                    </aside>

                    <section className="min-h-[520px] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_1px_3px_rgba(38,52,69,0.06)]">
                        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                            <div>
                                <h2 className="font-semibold text-[#263445]">Image Review</h2>
                                <p className="mt-0.5 text-xs text-slate-500">
                                    {hasResult ? 'Illustrative bounding boxes shown for review only' : 'Waiting for uploaded image'}
                                </p>
                            </div>
                            {hasResult && (
                                <span className="rounded-full bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-700">
                                    {reviewStatus}
                                </span>
                            )}
                        </div>

                        <div className="relative flex min-h-[420px] items-center justify-center bg-slate-950/95 p-4">
                            {imageUrl ? (
                                <div className="relative max-h-[520px] max-w-full overflow-hidden rounded-lg">
                                    <img
                                        src={imageUrl}
                                        alt="Uploaded prototype review"
                                        className="block max-h-[520px] max-w-full object-contain"
                                    />
                                    {hasResult && illustrativeBoxes.map((box) => (
                                        <div
                                            key={box.id}
                                            className="absolute border-2 border-[#20A39E] bg-[#20A39E]/10"
                                            style={{
                                                left: box.left,
                                                top: box.top,
                                                width: box.width,
                                                height: box.height,
                                            }}
                                        >
                                            <span className="absolute -top-6 left-[-2px] whitespace-nowrap rounded-t bg-[#20A39E] px-1.5 py-1 text-[10px] font-semibold text-white">
                                                {box.id}
                                            </span>
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="text-center text-slate-400">
                                    <ImagePlus className="mx-auto size-10" />
                                    <p className="mt-3 text-sm">No image uploaded</p>
                                </div>
                            )}
                        </div>

                        {hasResult && (
                            <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 p-3">
                                <button
                                    type="button"
                                    onClick={(event) => preventAndReview(event, 'Rejected')}
                                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-rose-200 px-3 text-sm font-medium text-rose-700"
                                >
                                    <XCircle className="size-4" />
                                    Reject Detection
                                </button>
                                <button
                                    type="button"
                                    onClick={(event) => preventAndReview(event, 'Manual Verification')}
                                    className="inline-flex h-9 items-center gap-2 rounded-lg border border-amber-200 px-3 text-sm font-medium text-amber-700"
                                >
                                    <AlertTriangle className="size-4" />
                                    Mark for Manual Verification
                                </button>
                                <button
                                    type="button"
                                    onClick={(event) => preventAndReview(event, 'Confirmed')}
                                    className="inline-flex h-9 items-center gap-2 rounded-lg bg-[#163A5F] px-3 text-sm font-semibold text-white"
                                >
                                    <CheckCircle2 className="size-4" />
                                    Confirm Detection
                                </button>
                            </div>
                        )}
                    </section>
                </div>
            </div>
        </>
    );
}
