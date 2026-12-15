import {
  ArrowLeftRight, Calculator, CircleHelp, Compass, FileText, Gamepad2,
  Layers, Mouse, PencilLine, ScanLine, Shuffle, Sparkles, Timer, Type,
  UserRound, UsersRound, MessageSquare, HardDrive, ListOrdered,
  type LucideIcon,
} from 'lucide-react'

const sectionIcons: Record<string, LucideIcon> = {
  generateurs: Sparkles, texte: Type, calculateurs: Calculator,
  performance: Timer, creation: Layers, peripheriques: Mouse, decouverte: Compass,
}

const toolIcons: Record<string, LucideIcon> = {
  'generateur-pseudo-gaming': UserRound,
  'generateur-nom-personnage': PencilLine,
  'generateur-nom-clan': UsersRound,
  'generateur-bio-discord': MessageSquare,
  'calculateur-temps-telechargement': Timer,
  'cout-par-heure-de-jeu': Calculator,
  'calculateur-stockage-jeux': HardDrive,
  'createur-tier-list': ListOrdered,
  'test-manette': Gamepad2,
  'test-de-reflexes': ScanLine,
  'choisir-son-prochain-jeu': Shuffle,
  'convertisseur-sensibilite-souris': ArrowLeftRight,
  'convertisseur-casse-texte': Type,
  'generateur-anagrammes': ArrowLeftRight,
  'generateur-lorem-ipsum': FileText,
  'generateur-texte-elfique': Sparkles,
}

export function CatalogIcon({ name, kind = 'section', size = 21 }: {
  name: string
  kind?: 'section' | 'tool'
  size?: number
}) {
  const Icon = (kind === 'section' ? sectionIcons : toolIcons)[name] ?? CircleHelp
  return <Icon size={size} strokeWidth={1.8} aria-hidden="true" focusable="false" />
}
