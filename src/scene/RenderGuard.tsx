import { Component, useEffect, type ReactNode } from 'react'
import { useThree } from '@react-three/fiber'
import { diagnostics } from '../lib/diagnostics'
import { degradeToLow, supportsPostprocessing } from '../lib/renderSafety'

/**
 * Makes rendering resilient on real-world GPUs:
 *  - restarts the render loop whenever the frameloop mode changes (R3F does not do this itself)
 *  - shader compile/link errors → fall back to the low tier instead of a black screen
 *  - WebGL context loss → fall back to low and let three.js restore the context
 *  - records renderer info for the ?debug panel
 */
export function RenderGuard({ frameloop }: { frameloop: string }) {
  const gl = useThree((s) => s.gl)
  const invalidate = useThree((s) => s.invalidate)

  useEffect(() => {
    invalidate()
  }, [frameloop, invalidate])

  useEffect(() => {
    const ctx = gl.getContext()
    const ext = ctx.getExtension('WEBGL_debug_renderer_info')
    diagnostics.set('renderer', ext ? String(ctx.getParameter(ext.UNMASKED_RENDERER_WEBGL)) : 'unknown')
    diagnostics.set('webgl', gl.capabilities.isWebGL2 ? 'WebGL2' : 'WebGL1')
    diagnostics.set('float targets', supportsPostprocessing(gl) ? 'yes' : 'no')
    diagnostics.set('max samples', String(gl.capabilities.maxSamples))
    if (!supportsPostprocessing(gl)) degradeToLow('no float render targets')

    gl.debug.checkShaderErrors = true
    gl.debug.onShaderError = (g, program) => {
      const log = g.getProgramInfoLog(program) ?? ''
      console.error('[museum] shader error', log)
      degradeToLow(`shader error: ${log.slice(0, 120)}`)
    }
    const canvas = gl.domElement
    const onLost = (e: Event) => {
      e.preventDefault()
      degradeToLow('WebGL context lost')
    }
    const onRestored = () => {
      diagnostics.log('WebGL context restored')
      invalidate()
    }
    canvas.addEventListener('webglcontextlost', onLost)
    canvas.addEventListener('webglcontextrestored', onRestored)
    return () => {
      canvas.removeEventListener('webglcontextlost', onLost)
      canvas.removeEventListener('webglcontextrestored', onRestored)
    }
  }, [gl, invalidate])

  return null
}

/** Catches errors thrown while building optional effects (e.g. post-processing). */
export class EffectsBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch(error: unknown) {
    degradeToLow(`effects failed: ${error instanceof Error ? error.message : String(error)}`)
  }
  render() {
    return this.state.failed ? null : this.props.children
  }
}
