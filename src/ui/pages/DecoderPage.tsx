import { Candidates } from '@/ui/components/Candidates';
import { Explanation } from '@/ui/components/Explanation';
import { InputBox } from '@/ui/components/InputBox';
import { OperationList } from '@/ui/components/OperationList';
import { OutputBox } from '@/ui/components/OutputBox';
import { RecipePanel } from '@/ui/components/RecipePanel';
import { useDecoder } from '@/ui/state/useDecoder';

export function DecoderPage() {
  const decoder = useDecoder();

  return (
    <main className="page">
      <div className="page__head">
        <div>
          <h1 className="page__title">Decoder</h1>
          <p className="page__lead">
            Tempel teks, pilih operasi, lihat hasilnya. Tidak tahu ini kode apa? Lihat tebakan otomatis.
          </p>
        </div>
        <span className="chip chip--privacy">Diproses di browser, data tidak dikirim ke server</span>
      </div>

      <div className="workspace">
        <OperationList onAdd={decoder.addStep} />
        <RecipePanel
          steps={decoder.steps}
          mode={decoder.mode}
          pending={decoder.pending}
          failedAt={decoder.output.status === 'error' ? decoder.output.failedAt : undefined}
          onParamChange={decoder.updateParam}
          onRemove={decoder.removeStep}
          onMove={decoder.moveStep}
          onResetAuto={decoder.resetToAuto}
        />
        <div className="col-main">
          <InputBox value={decoder.input} onChange={decoder.changeInput} />
          <Candidates
            detect={decoder.detect}
            hasInput={decoder.input.trim() !== ''}
            selected={decoder.selected}
            onSelect={decoder.selectCandidate}
          />
          <OutputBox
            output={decoder.output}
            steps={decoder.steps}
            pending={decoder.pending}
            onUseAsInput={decoder.outputToInput}
          />
          <Explanation candidate={decoder.selectedCandidate} steps={decoder.steps} />
        </div>
      </div>
    </main>
  );
}
