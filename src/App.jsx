import { useState } from 'react'
import './App.css'
import regions from './regions.json'

function App() {
  const [config, setConfig] = useState({
    projectId: 'myproject-live',
    domain: 'admin.myproject.shop.',
    zone: 'myproject-shop',
    type: 'CNAME',
    ttl: '60',
    prefix: 'z-alb-',
    mode: 'create', // 'create' or 'update'
    addressMode: 'manual', // 'manual' or 'region'
    baseUrl: '',
    separator: '.'
  })

  const [continentAddresses, setContinentAddresses] = useState({})
  const [globalAddress, setGlobalAddress] = useState('')
  const [generatedCommands, setGeneratedCommands] = useState([])
  const [combinedCommand, setCombinedCommand] = useState('')

  const handleConfigChange = (field, value) => {
    setConfig(prev => ({
      ...prev,
      [field]: value
    }))
  }

  const handleContinentAddressChange = (continent, address) => {
    setContinentAddresses(prev => ({
      ...prev,
      [continent]: address
    }))
  }

  const handleGlobalAddressChange = (address) => {
    setGlobalAddress(address)
  }

  // 도메인에 점이 없으면 추가하는 헬퍼 함수
  const ensureDotSuffix = (domain) => {
    if (!domain) return domain
    return domain.endsWith('.') ? domain : domain + '.'
  }

  // 지역 코드에서 주소를 자동 생성하는 헬퍼 함수
  const generateRegionAddress = (regionCode) => {
    if (config.addressMode !== 'region' || !config.baseUrl) return ''
    return `${regionCode}${config.separator}${config.baseUrl}`
  }

  const generateCommands = () => {
    const commands = []
    const routingPolicyItems = []

    const baseCommand = config.mode === 'create' ? 'record-sets create' : 'record-sets update'
    const additionalFlags = config.mode === 'update' ? ' --no-enable-geo-fencing --no-enable-health-checking' : ''

    // Global 정책 아이템 추가
    if (globalAddress) {
      const finalAddress = ensureDotSuffix(globalAddress)
      routingPolicyItems.push(`--routing-policy-item="location=global,rrdatas=${finalAddress}"`)

      commands.push({
        continent: 'Global',
        region: 'Worldwide',
        regionCode: 'global',
        address: finalAddress,
        command: `gcloud dns --project=${config.projectId} ${baseCommand} ${ensureDotSuffix(config.domain)} --zone="${config.zone}" --type="${config.type}" --ttl="${config.ttl}" --routing-policy-type="GEO" --routing-policy-item="location=global,rrdatas=${finalAddress}"${additionalFlags}`
      })
    }

    // 대륙별 정책 아이템 및 개별 명령어 추가
    Object.entries(regions).forEach(([continent, regionList]) => {
      if (config.addressMode === 'region') {
        // Region 모드: 각 지역별로 자동 생성된 주소 사용
        regionList.forEach(region => {
          const autoAddress = generateRegionAddress(region.code)
          if (autoAddress) {
            const finalAddress = ensureDotSuffix(autoAddress)
            routingPolicyItems.push(`--routing-policy-item="location=${region.code},rrdatas=${finalAddress}"`)

            commands.push({
              continent,
              region: region.location,
              regionCode: region.code,
              address: finalAddress,
              command: `gcloud dns --project=${config.projectId} ${baseCommand} ${ensureDotSuffix(config.domain)} --zone="${config.zone}" --type="${config.type}" --ttl="${config.ttl}" --routing-policy-type="GEO" --routing-policy-item="location=${region.code},rrdatas=${finalAddress}"${additionalFlags}`
            })
          }
        })
      } else {
        // Manual 모드: 대륙별 주소 사용
        const continentAddress = continentAddresses[continent]

        if (continentAddress) {
          const finalAddress = ensureDotSuffix(continentAddress)

          regionList.forEach(region => {
            routingPolicyItems.push(`--routing-policy-item="location=${region.code},rrdatas=${finalAddress}"`)

            commands.push({
              continent,
              region: region.location,
              regionCode: region.code,
              address: finalAddress,
              command: `gcloud dns --project=${config.projectId} ${baseCommand} ${ensureDotSuffix(config.domain)} --zone="${config.zone}" --type="${config.type}" --ttl="${config.ttl}" --routing-policy-type="GEO" --routing-policy-item="location=${region.code},rrdatas=${finalAddress}"${additionalFlags}`
            })
          })
        }
      }
    })

    // 통합 명령어 생성
    if (routingPolicyItems.length > 0) {
      const finalDomain = ensureDotSuffix(config.domain)
      const combined = `gcloud dns --project=${config.projectId} ${baseCommand} ${finalDomain} --zone="${config.zone}" --type="${config.type}" --ttl="${config.ttl}" --routing-policy-type="GEO" ${routingPolicyItems.join(' ')}${additionalFlags}`
      setCombinedCommand(combined)
    } else {
      setCombinedCommand('')
    }

    setGeneratedCommands(commands)
  }

  const copyToClipboard = (command) => {
    navigator.clipboard.writeText(command)
    alert('명령어가 클립보드에 복사되었습니다!')
  }

  const copyAllCommands = () => {
    const allCommands = generatedCommands.map(cmd => cmd.command).join('\n')
    navigator.clipboard.writeText(allCommands)
    alert('모든 명령어가 클립보드에 복사되었습니다!')
  }

  return (
    <div className="app">
      <header>
        <h1>GCP GEO DNS Record Generator</h1>
        <p>Google Cloud Platform의 GEO DNS 레코드 생성 명령어를 만들어보세요</p>
      </header>

      <div className="config-section">
        <h2>기본 설정</h2>
        <div className="config-grid">
          <div className="config-item">
            <label htmlFor="mode">작업 모드:</label>
            <select
              id="mode"
              value={config.mode}
              onChange={(e) => handleConfigChange('mode', e.target.value)}
            >
              <option value="create">생성 (create)</option>
              <option value="update">수정 (update)</option>
            </select>
            <small className="config-help">
              {config.mode === 'create'
                ? '새로운 DNS 레코드를 생성합니다'
                : '기존 DNS 레코드를 수정합니다 (geo-fencing, health-checking 비활성화)'}
            </small>
          </div>

          <div className="config-item">
            <label htmlFor="projectId">Project ID:</label>
            <input
              id="projectId"
              type="text"
              value={config.projectId}
              onChange={(e) => handleConfigChange('projectId', e.target.value)}
              placeholder="your-project-id"
            />
          </div>

          <div className="config-item">
            <label htmlFor="domain">Domain:</label>
            <input
              id="domain"
              type="text"
              value={config.domain}
              onChange={(e) => handleConfigChange('domain', e.target.value)}
              placeholder="subdomain.example.com"
            />
            <small className="config-help">명령어 생성 시 도메인 끝에 점(.)이 자동으로 추가됩니다</small>
          </div>

          <div className="config-item">
            <label htmlFor="zone">DNS Zone:</label>
            <input
              id="zone"
              type="text"
              value={config.zone}
              onChange={(e) => handleConfigChange('zone', e.target.value)}
              placeholder="example-com"
            />
          </div>

          <div className="config-item">
            <label htmlFor="type">Record Type:</label>
            <select
              id="type"
              value={config.type}
              onChange={(e) => handleConfigChange('type', e.target.value)}
            >
              <option value="CNAME">CNAME</option>
              <option value="A">A</option>
            </select>
          </div>

          <div className="config-item">
            <label htmlFor="ttl">TTL:</label>
            <input
              id="ttl"
              type="number"
              value={config.ttl}
              onChange={(e) => handleConfigChange('ttl', e.target.value)}
              placeholder="60"
            />
          </div>

          <div className="config-item">
            <label htmlFor="prefix">Address Prefix:</label>
            <input
              id="prefix"
              type="text"
              value={config.prefix}
              onChange={(e) => handleConfigChange('prefix', e.target.value)}
              placeholder="z-alb-"
            />
          </div>

          <div className="config-item">
            <label htmlFor="addressMode">주소 설정 모드:</label>
            <select
              id="addressMode"
              value={config.addressMode}
              onChange={(e) => handleConfigChange('addressMode', e.target.value)}
            >
              <option value="manual">수동 설정 (대륙별)</option>
              <option value="region">자동 생성 (지역별)</option>
            </select>
            <small className="config-help">
              {config.addressMode === 'manual'
                ? '대륙별로 주소를 직접 입력합니다'
                : '지역 코드를 기반으로 주소를 자동 생성합니다'}
            </small>
          </div>

          {config.addressMode === 'region' && (
            <>
              <div className="config-item">
                <label htmlFor="baseUrl">Base URL:</label>
                <input
                  id="baseUrl"
                  type="text"
                  value={config.baseUrl}
                  onChange={(e) => handleConfigChange('baseUrl', e.target.value)}
                  placeholder="example.com"
                />
                <small className="config-help">예: us-east1.example.com 형태로 생성됩니다</small>
              </div>

              <div className="config-item">
                <label htmlFor="separator">구분자:</label>
                <select
                  id="separator"
                  value={config.separator}
                  onChange={(e) => handleConfigChange('separator', e.target.value)}
                >
                  <option value=".">점 (.)</option>
                  <option value="-">하이픈 (-)</option>
                  <option value="_">언더스코어 (_)</option>
                </select>
                <small className="config-help">지역코드와 Base URL 사이의 구분자입니다</small>
              </div>
            </>
          )}
        </div>
      </div>

      <div className="global-section">
        <h2>Global 주소 설정 (선택사항)</h2>
        <div className="global-address-container">
          <div className="global-address-input">
            <input
              type="text"
              placeholder={config.addressMode === 'region' && config.baseUrl ? `global${config.separator}${config.baseUrl}` : `${config.prefix}global.${config.domain}`}
              value={globalAddress}
              onChange={(e) => handleGlobalAddressChange(e.target.value)}
            />
            <span className="global-description">모든 지역에 대한 기본 주소 (명령어 생성 시 점이 자동 추가됩니다)</span>
          </div>
        </div>
      </div>

      {config.addressMode === 'manual' ? (
        <div className="regions-section">
          <h2>대륙별 주소 설정</h2>
          {Object.entries(regions).map(([continent, regionList]) => (
            <div key={continent} className="continent-group">
              <div className="continent-header">
                <h3>{continent}</h3>
                <div className="continent-address-input">
                  <input
                    type="text"
                    placeholder={`${config.prefix}${continent.toLowerCase().replace(/\s+/g, '')}.${config.domain}`}
                    value={continentAddresses[continent] || ''}
                    onChange={(e) => handleContinentAddressChange(continent, e.target.value)}
                  />
                  <span className="region-count">({regionList.length}개 지역)</span>
                </div>
                <small className="address-help">명령어 생성 시 주소 끝에 점(.)이 자동으로 추가됩니다</small>
              </div>

              <div className="regions-grid">
                {regionList.map(region => (
                  <div key={region.code} className="region-item active">
                    <div className="region-header">
                      <strong>{region.location}</strong>
                      <span className="region-code">({region.code})</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="regions-section">
          <h2>지역별 자동 생성 주소 미리보기</h2>
          {config.baseUrl ? (
            Object.entries(regions).map(([continent, regionList]) => (
              <div key={continent} className="continent-group">
                <div className="continent-header">
                  <h3>{continent}</h3>
                  <span className="region-count">({regionList.length}개 지역)</span>
                </div>

                <div className="regions-grid">
                  {regionList.map(region => {
                    const autoAddress = generateRegionAddress(region.code)
                    return (
                      <div key={region.code} className="region-item auto-generated">
                        <div className="region-header">
                          <strong>{region.location}</strong>
                          <span className="region-code">({region.code})</span>
                        </div>
                        <div className="auto-address">
                          {autoAddress || `${region.code}${config.separator}${config.baseUrl}`}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>
            ))
          ) : (
            <div className="region-preview-placeholder">
              <p>Base URL을 입력하시면 자동 생성된 주소들을 미리볼 수 있습니다.</p>
            </div>
          )}
        </div>
      )}

      <div className="actions-section">
        <button onClick={generateCommands} className="generate-btn">
          {config.mode === 'create' ? '생성 명령어 만들기' : '수정 명령어 만들기'}
        </button>
      </div>

      {combinedCommand && (
        <div className="combined-command-section">
          <div className="combined-header">
            <h2>통합 명령어 (한번에 모든 지역 {config.mode === 'create' ? '추가' : '수정'})</h2>
            <button onClick={() => copyToClipboard(combinedCommand)} className="copy-combined-btn">
              통합 명령어 복사
            </button>
          </div>
          <div className="combined-command-container">
            <code className="combined-command">{combinedCommand}</code>
          </div>
        </div>
      )}

      {generatedCommands.length > 0 && (
        <div className="commands-section">
          <div className="commands-header">
            <h2>개별 명령어 (지역별로 따로 {config.mode === 'create' ? '생성' : '수정'})</h2>
            <button onClick={copyAllCommands} className="copy-all-btn">
              모든 개별 명령어 복사
            </button>
          </div>

          {generatedCommands.map((cmd, index) => (
            <div key={index} className="command-item">
              <div className="command-info">
                <span className={`continent ${cmd.continent === 'Global' ? 'global' : ''}`}>{cmd.continent}</span>
                <span className="region">{cmd.region}</span>
                <span className="region-code">({cmd.regionCode})</span>
                <span className="address">→ {cmd.address}</span>
              </div>
              <div className="command-container">
                <code className="command">{cmd.command}</code>
                <button
                  onClick={() => copyToClipboard(cmd.command)}
                  className="copy-btn"
                >
                  복사
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export default App
