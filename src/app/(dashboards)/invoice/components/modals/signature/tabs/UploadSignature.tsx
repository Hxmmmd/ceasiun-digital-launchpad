"use client";

import { useState } from "react";

// ShadCn
import { TabsContent } from "@/components/ui/tabs";

// Components
import { BaseButton } from "@/app/(dashboards)/invoice/components";

// Contexts
import { useSignatureContext } from "@/invoify/contexts/SignatureContext";

// Icons
import { Check, ImageUp, Trash2, Upload } from "lucide-react";

// Types
import { SignatureTabs } from "@/types";

type UploadSignatureProps = {
    handleSaveSignature: () => void;
};

const UploadSignature = ({ handleSaveSignature }: UploadSignatureProps) => {
    const {
        uploadSignatureRef,
        uploadSignatureImg,
        handleUploadSignatureChange,
        handleUploadSignatureFile,
        handleRemoveUploadedSignature,
    } = useSignatureContext();
    const [isDragging, setIsDragging] = useState(false);

    const openFilePicker = () => uploadSignatureRef?.current?.click();

    return (
        <TabsContent value={SignatureTabs.UPLOAD} className="pt-2">
            <div className="space-y-4">
                <div
                    role="button"
                    tabIndex={0}
                    aria-label={uploadSignatureImg ? "Replace signature image" : "Upload signature image"}
                    onClick={openFilePicker}
                    onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                            event.preventDefault();
                            openFilePicker();
                        }
                    }}
                    onDragEnter={(event) => {
                        event.preventDefault();
                        setIsDragging(true);
                    }}
                    onDragOver={(event) => {
                        event.preventDefault();
                        setIsDragging(true);
                    }}
                    onDragLeave={(event) => {
                        if (!event.currentTarget.contains(event.relatedTarget as Node | null)) {
                            setIsDragging(false);
                        }
                    }}
                    onDrop={(event) => {
                        event.preventDefault();
                        setIsDragging(false);
                        const file = event.dataTransfer.files[0];
                        if (file) handleUploadSignatureFile(file);
                    }}
                    className={`group relative flex min-h-[15rem] cursor-pointer flex-col items-center justify-center overflow-hidden rounded-xl border border-dashed px-5 py-6 text-center outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background ${
                        isDragging
                            ? "border-primary bg-primary/10"
                            : "border-border bg-muted/20 hover:border-primary/60 hover:bg-muted/35"
                    }`}
                    style={{
                        backgroundImage: isDragging
                            ? undefined
                            : "linear-gradient(to right, rgb(255 255 255 / 4%) 1px, transparent 1px), linear-gradient(to bottom, rgb(255 255 255 / 4%) 1px, transparent 1px)",
                        backgroundSize: "48px 48px",
                    }}
                >
                    <input
                        ref={uploadSignatureRef}
                        type="file"
                        onChange={handleUploadSignatureChange}
                        onClick={(event) => event.stopPropagation()}
                        accept="image/*"
                        className="sr-only"
                        tabIndex={-1}
                    />

                    {uploadSignatureImg ? (
                        <>
                            <span className="mb-4 flex h-28 w-full items-center justify-center rounded-lg border border-border/70 bg-white p-3 shadow-sm">
                                <img
                                    src={uploadSignatureImg}
                                    alt="Signature preview"
                                    className="max-h-full max-w-full object-contain"
                                />
                            </span>
                            <span className="text-sm font-medium text-foreground">
                                Signature image ready
                            </span>
                            <span className="mt-1 text-xs text-muted-foreground">
                                Click or drop another image to replace it
                            </span>
                        </>
                    ) : (
                        <>
                            <span className="mb-4 flex h-20 w-20 items-center justify-center rounded-2xl border border-border/70 bg-background/90 text-muted-foreground shadow-lg transition-all group-hover:-translate-y-0.5 group-hover:text-primary">
                                <Upload className="h-7 w-7" aria-hidden="true" />
                            </span>
                            <span className="text-base font-semibold text-foreground">
                                Upload signature image
                            </span>
                            <span className="mt-1.5 text-sm text-muted-foreground">
                                Drag and drop your image here, or <span className="font-medium text-primary">browse files</span>
                            </span>
                            <span className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-background/75 px-2.5 py-1 text-xs text-muted-foreground">
                                <ImageUp className="h-3.5 w-3.5" aria-hidden="true" />
                                PNG, JPG, or SVG
                            </span>
                        </>
                    )}
                </div>

                <div className="flex justify-end gap-2">
                    {uploadSignatureImg && (
                        <BaseButton
                            tooltipLabel="Remove signature image"
                            variant="outline"
                            onClick={handleRemoveUploadedSignature}
                        >
                            Remove
                            <Trash2 />
                        </BaseButton>
                    )}
                    <BaseButton
                        tooltipLabel="Save changes"
                        disabled={!uploadSignatureImg}
                        onClick={handleSaveSignature}
                    >
                        Done
                        <Check />
                    </BaseButton>
                </div>
            </div>
        </TabsContent>
    );
};

export default UploadSignature;
