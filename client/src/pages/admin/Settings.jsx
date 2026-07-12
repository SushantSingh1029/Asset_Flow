import PageHeader from '../../components/ui/PageHeader';

const Settings = () => {
  return (
    <div className="space-y-6 max-w-4xl">
      <PageHeader title="Settings" description="System and application preferences" />
      
      <div className="bg-[var(--color-surface-dark)] border border-slate-800 rounded-xl p-6 text-center text-slate-400">
        Settings module (Theme, Notifications) placeholder for future implementation.
      </div>
    </div>
  );
};

export default Settings;
