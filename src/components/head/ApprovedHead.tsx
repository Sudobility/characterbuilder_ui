export function ApprovedHead({ render }: { render: string }) {
  return <div className="flex items-center gap-3 rounded-lg border border-theme-border p-3">
    <img src={render} width={72} height={72} alt="Approved 3D head" className="rounded-md" />
    <div>
      <h3 className="font-semibold">Approved 3D head</h3>
      <p className="text-sm text-theme-text-secondary">This head and your attributes guide the portrait.</p>
    </div>
  </div>;
}
