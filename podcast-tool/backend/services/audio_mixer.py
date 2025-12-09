import os
from pydub import AudioSegment
from typing import List, Optional

class AudioMixer:
    @staticmethod
    def merge_segments(segment_paths: List[str], output_path: str, background_music_path: Optional[str] = None):
        """
        Merges a list of audio file paths into a single file.
        optionally adds background music.
        """
        combined = AudioSegment.empty()
        
        # Stitch dialogue
        for path in segment_paths:
            if os.path.exists(path):
                try:
                    segment = AudioSegment.from_wav(path)
                    combined += segment
                    # Add small pause between segments
                    combined += AudioSegment.silent(duration=300) 
                except Exception as e:
                    print(f"Error loading segment {path}: {e}")
        
        # Overlay Background Music if provided
        if background_music_path and os.path.exists(background_music_path):
            try:
                bg_music = AudioSegment.from_wav(background_music_path)
                
                # Loop music if shorter than content
                if len(bg_music) < len(combined):
                     loops = len(combined) // len(bg_music) + 1
                     bg_music = bg_music * loops
                
                # Trim to length
                bg_music = bg_music[:len(combined)]
                
                # Lower volume of background music
                bg_music = bg_music - 20 # reduce by 20dB
                
                combined = combined.overlay(bg_music)
            except Exception as e:
                print(f"Error processing background music: {e}")

        combined.export(output_path, format="mp3")
        return output_path
