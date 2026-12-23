import React from 'react';
import { OrnateButton, OrnateFrame, Separator } from './ThemeUI';
import { MnemosyneRobot } from './MnemosyneCore';
import { useI18n } from '../game/i18nContext';

export const QuitConfirmModal: React.FC<{
  hasActiveGame: boolean;
  onStay: () => void;
  onConfirmQuit: () => void;
}> = ({ hasActiveGame, onStay, onConfirmQuit }) => {
  const { t } = useI18n();
  return (
    <div
      className="fixed inset-0 z-[70] bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={t.quitTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onStay();
      }}
    >
      <OrnateFrame border="#a62639" bg="#140c10" className="max-w-[460px] w-full p-6 text-center space-y-4 animate-modal-panel">
        <div className="flex justify-center">
          <MnemosyneRobot state="intervention" size="xs" cropMode="head" />
        </div>
        <h2 className="font-titre text-2xl sm:text-3xl text-[#e8c87a]">{t.quitTitle}</h2>
        <Separator color="#a62639" />
        <p className="font-lecture text-lg text-[#ece6db] leading-relaxed">
          {hasActiveGame ? t.quitDescSaved : t.quitDescMenu}
        </p>
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          <OrnateButton onClick={onStay} className="flex-1">
            {t.quitStay}
          </OrnateButton>
          <OrnateButton variant="danger" onClick={onConfirmQuit} className="flex-1">
            {t.quitConfirm}
          </OrnateButton>
        </div>
      </OrnateFrame>
    </div>
  );
};

export const ExitedSessionScreen: React.FC<{
  onRejoin: () => void;
}> = ({ onRejoin }) => {
  const { t } = useI18n();
  return (
    <div
      className="w-screen h-screen flex items-center justify-center p-6"
      style={{ background: 'radial-gradient(circle at 50% 35%, #19121a 0%, #070609 75%)' }}
    >
      <OrnateFrame className="max-w-[540px] w-full p-8 text-center space-y-5 animate-screen-enter">
        <div className="flex justify-center">
          <MnemosyneRobot state="defeat" size="sm" cropMode="bust" />
        </div>
        <h1 className="font-titre text-3xl text-[#e8c87a]">{t.exitedTitle}</h1>
        <Separator />
        <p className="font-lecture text-xl text-[#ece6db] leading-relaxed">{t.exitedDesc}</p>
        <p className="font-ui-m text-sm text-[#a69e94] leading-relaxed border border-[#c9a24e]/30 bg-[#0f0d13] p-3">
          {t.exitedBrowserNote}
        </p>
        <div className="pt-2 flex justify-center">
          <OrnateButton onClick={onRejoin} className="min-w-[220px]">
            {t.rejoinGame}
          </OrnateButton>
        </div>
      </OrnateFrame>
    </div>
  );
};
