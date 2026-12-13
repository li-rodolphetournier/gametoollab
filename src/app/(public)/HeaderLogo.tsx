const directory = '/branding/gamertoollab-header-v1-'
const widths = [360, 720, 1080]
const srcSet = widths.map((width) => `${directory}${width}.webp ${width}w`).join(', ')

const sizes = {
  round: '(max-width: 376px) calc(100vw - 16px), (max-width: 660px) 360px, 440px',
  classic: '(max-width: 412px) calc(100vw - 32px), (max-width: 660px) 380px, 540px',
}

export function HeaderLogo({ variant }: { variant: 'round' | 'classic' }) {
  return (
    <img
      className={variant === 'round' ? 'medallion-logo' : undefined}
      src={`${directory}720.webp`}
      srcSet={srcSet}
      sizes={sizes[variant]}
      alt=""
      width={2048}
      height={682}
      fetchPriority="high"
    />
  )
}
