import { useEffect, useState } from 'react'
import { getPlayerImage, handleImageError } from '../services/imageService.js'

export default function PlayerAvatar({ player, className = '' }) {
  const [src, setSrc] = useState(() => getPlayerImage(player))

  useEffect(() => {
    setSrc(getPlayerImage(player))
  }, [player?.id, player?.image_url])

  const onError = (event) => {
    handleImageError(event)
    setSrc('/assets/default-player.svg')
  }

  return <img className={`player-photo ${className}`} src={src} alt={player?.name ? `${player.name} portrait` : 'Cricketer portrait'} loading="lazy" onError={onError} />
}
