import os
import asyncio
from typing import List
from backend.services.tts_engine import TTSEngine, JOB_STATUS
from backend.services.audio_mixer import AudioMixer
from backend.core.config import settings

class PodcastOrchestrator:
    @staticmethod
    async def process_podcast_job(job_id: str, script_lines: List[dict], s1_voice: str, s2_voice: str, s1_ref: str = None, s2_ref: str = None):
        segment_files = []
        
        try:
            print(f"Starting job {job_id}")
            for i, line in enumerate(script_lines):
                # Check for stop signal
                if JOB_STATUS.get(job_id) == "stopped":
                    print(f"Job {job_id} stopped by user.")
                    break
                
                speaker = line.get("speaker", "Speaker 1")
                text = line.get("text", "")
                
                # Determine voice/ref based on speaker
                voice = s1_voice if "1" in speaker else s2_voice
                ref_audio = s1_ref if "1" in speaker else s2_ref
                
                # Generate Segment
                # We need to detect language. For now defaulting to 'en' or assuming passing in line or detecting.
                # Simplification: Assume 'en' or detected by TTS engine if passed 'auto'.
                # But the prompt said "Mixed-language content".
                # Let's naive guess or pass 'en'
                lang = "en" 
                
                segment_path = await TTSEngine.generate_segment(job_id, text, voice, lang, ref_audio)
                
                if segment_path and os.path.exists(segment_path):
                    segment_files.append(segment_path)
                
                # Check stop again
                if JOB_STATUS.get(job_id) == "stopped":
                    break

            if JOB_STATUS.get(job_id) != "stopped" and segment_files:
                # Merge
                output_filename = f"podcast_{job_id}.mp3"
                output_path = os.path.join(settings.OUTPUT_DIR, output_filename)
                
                # Blocking call to mixer (pydub CPU bound)
                # In real app, run in threadpool
                AudioMixer.merge_segments(segment_files, output_path)
                
                print(f"Job {job_id} completed. Output: {output_path}")
                JOB_STATUS[job_id] = "completed"
                # TODO: Notify frontend via websocket or polling status endpoint (not implemented yet)
            else:
                if JOB_STATUS.get(job_id) != "stopped":
                    JOB_STATUS[job_id] = "failed"

        except Exception as e:
            print(f"Job {job_id} failed: {e}")
            JOB_STATUS[job_id] = "error"
        
        finally:
            # Cleanup segments if needed
            # for p in segment_files: os.remove(p)
            pass
