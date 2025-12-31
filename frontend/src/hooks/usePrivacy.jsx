import usePrivacyStore from '@/store/privacyStore';

/**
 * Hook to apply privacy mode to sensitive data
 * Blurs/hides patient names and diagnosis until hovered
 */
export const usePrivacy = () => {
  const { privacyMode } = usePrivacyStore();

  const privacyClass = (enabled = true) => {
    if (!enabled || !privacyMode) return '';
    return 'blur-sm hover:blur-none transition-all duration-200';
  };

  const PrivacyWrapper = ({ children, enabled = true, className = '' }) => {
    if (!enabled || !privacyMode) {
      return <span className={className}>{children}</span>;
    }

    return (
      <span className={`${privacyClass(enabled)} ${className}`} title="Hover to reveal">
        {children}
      </span>
    );
  };

  return { privacyMode, privacyClass, PrivacyWrapper };
};

export default usePrivacy;

