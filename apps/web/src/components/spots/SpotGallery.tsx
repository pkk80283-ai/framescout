interface Props {
  photos: string[];
  sampleWorks?: string[];
}

export default function SpotGallery({ photos, sampleWorks = [] }: Props) {
  const images = [...photos, ...sampleWorks].slice(0, 4);
  if (images.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-2">
      {images.map((src, index) => (
        <figure key={`${src}-${index}`} className="overflow-hidden rounded-xl bg-[#F5F5F7]">
          <div className="aspect-[4/3] overflow-hidden">
            <img src={src} alt={`地点参考图 ${index + 1}`} className="h-full w-full object-cover" />
          </div>
          <figcaption className="flex h-8 items-center justify-between border-t border-[#E5E5EA] bg-white px-2.5">
            <span className="fs-meta text-[#6E6E77]">REF {String(index + 1).padStart(2, '0')}</span>
            <span className="text-[10px] text-[#AEAEB5]">4:3</span>
          </figcaption>
        </figure>
      ))}
    </div>
  );
}
