import agoraToken from 'agora-token';
import type { AgoraTokenPayload } from '@classarena/shared';
import { env, isAgoraConfigured } from '../config/env.js';

const { RtcTokenBuilder, RtcRole } = agoraToken;

const TOKEN_TTL_SECONDS = 3600;

/**
 * Generates a short-lived Agora RTC token on the server so the App Certificate
 * is never exposed to browser clients. Falls back cleanly to demo mode when
 * Agora credentials are not yet configured.
 */
export function generateAgoraRtcToken(channel: string, uid: number): AgoraTokenPayload {
  const nowSec = Math.floor(Date.now() / 1000);
  const expiresAt = nowSec + TOKEN_TTL_SECONDS;

  if (!isAgoraConfigured()) {
    return {
      configured: false,
      appId: null,
      token: null,
      channel,
      uid,
      expiresAt,
    };
  }

  const token = RtcTokenBuilder.buildTokenWithUid(
    env.AGORA_APP_ID,
    env.AGORA_APP_CERTIFICATE,
    channel,
    uid,
    RtcRole.PUBLISHER,
    TOKEN_TTL_SECONDS,
    TOKEN_TTL_SECONDS
  );

  return {
    configured: true,
    appId: env.AGORA_APP_ID,
    token,
    channel,
    uid,
    expiresAt,
  };
}
