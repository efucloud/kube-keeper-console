import {
  ArrowRightOutlined,
  LockOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { FormattedMessage } from '@umijs/max';
import { Alert, Button, Form, Input, Spin, Typography } from 'antd';
import { createStyles } from 'antd-style';
import { nanoid } from 'nanoid';
import React, { useCallback, useEffect, useState } from 'react';
import { SelectLang } from '@/components';
import type {
  AccessTokenResponse,
  LoginByPassword,
  OidcConfig,
} from '@/services/common.d';
import { getAuthorizeInfo, loginByPassword } from '@/services/oauth.api';
import { addToken, getI18nLanguage, getToken } from '@/utils/global';

const { Text, Title } = Typography;

const useStyles = createStyles(() => ({
  page: {
    position: 'relative',
    display: 'flex',
    minHeight: '100vh',
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    padding: '32px',
    color: '#e7edf5',
    backgroundColor: '#07111f',
    backgroundImage:
      'radial-gradient(circle at 12% 18%, rgba(30, 99, 147, 0.28), transparent 34%), radial-gradient(circle at 88% 82%, rgba(236, 118, 42, 0.16), transparent 30%)',
    fontFamily: '"Avenir Next", "DIN Alternate", "PingFang SC", sans-serif',
    '&::before': {
      position: 'absolute',
      inset: 0,
      backgroundImage:
        'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
      backgroundSize: '44px 44px',
      content: '""',
      maskImage: 'linear-gradient(to bottom, black, transparent 85%)',
      pointerEvents: 'none',
    },
  },
  orbitalLine: {
    position: 'absolute',
    top: '-22%',
    right: '-8%',
    width: '52vw',
    height: '52vw',
    border: '1px solid rgba(94, 174, 224, 0.18)',
    borderRadius: '50%',
    boxShadow:
      '0 0 0 72px rgba(94, 174, 224, 0.035), 0 0 0 148px rgba(94, 174, 224, 0.025)',
    pointerEvents: 'none',
  },
  shell: {
    position: 'relative',
    zIndex: 1,
    display: 'grid',
    width: '100%',
    maxWidth: '1120px',
    minHeight: '620px',
    gridTemplateColumns: '1.12fr 0.88fr',
    overflow: 'hidden',
    border: '1px solid rgba(174, 203, 224, 0.18)',
    borderRadius: '24px',
    boxShadow: '0 36px 90px rgba(0, 0, 0, 0.38)',
    animation: 'login-rise 520ms cubic-bezier(0.2, 0.75, 0.2, 1) both',
    '@keyframes login-rise': {
      from: { opacity: 0, transform: 'translateY(18px)' },
      to: { opacity: 1, transform: 'translateY(0)' },
    },
    '@media (max-width: 860px)': {
      gridTemplateColumns: '1fr',
      minHeight: 'auto',
      maxWidth: '540px',
    },
  },
  brandPanel: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'space-between',
    overflow: 'hidden',
    padding: '58px 60px 46px',
    background:
      'linear-gradient(145deg, rgba(12, 35, 57, 0.96), rgba(7, 20, 35, 0.93))',
    '&::after': {
      position: 'absolute',
      right: '-96px',
      bottom: '-128px',
      width: '340px',
      height: '340px',
      border: '54px solid rgba(237, 124, 52, 0.12)',
      borderRadius: '50%',
      content: '""',
    },
    '@media (max-width: 860px)': {
      minHeight: '270px',
      padding: '34px 34px 30px',
    },
  },
  brandTop: {
    position: 'relative',
    zIndex: 1,
  },
  brandRow: {
    display: 'flex',
    alignItems: 'center',
    gap: '13px',
  },
  logo: {
    width: '42px',
    height: '42px',
    borderRadius: '10px',
    objectFit: 'cover',
    boxShadow: '0 8px 22px rgba(0, 0, 0, 0.25)',
  },
  kicker: {
    color: '#7fb8dc',
    fontSize: '11px',
    fontWeight: 700,
    letterSpacing: '0.22em',
    lineHeight: 1.4,
    textTransform: 'uppercase',
  },
  heroTitle: {
    maxWidth: '560px',
    margin: '74px 0 20px',
    color: '#f8fafc',
    fontSize: 'clamp(40px, 5vw, 68px)',
    fontWeight: 600,
    letterSpacing: '-0.045em',
    lineHeight: 0.98,
    '@media (max-width: 860px)': {
      margin: '38px 0 12px',
      fontSize: '42px',
    },
  },
  heroCopy: {
    maxWidth: '490px',
    color: 'rgba(221, 234, 245, 0.7)',
    fontSize: '15px',
    lineHeight: 1.8,
  },
  signalList: {
    position: 'relative',
    zIndex: 1,
    display: 'flex',
    gap: '32px',
    marginTop: '54px',
  },
  signal: {
    display: 'flex',
    flexDirection: 'column',
    gap: '5px',
  },
  signalValue: {
    color: '#f7a268',
    fontSize: '22px',
    fontWeight: 650,
    letterSpacing: '-0.02em',
  },
  signalLabel: {
    color: 'rgba(208, 225, 238, 0.5)',
    fontSize: '10px',
    fontWeight: 600,
    letterSpacing: '0.16em',
    textTransform: 'uppercase',
  },
  authPanel: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    padding: '42px 54px 32px',
    color: '#132336',
    background:
      'linear-gradient(180deg, rgba(250, 249, 245, 0.99), rgba(242, 239, 231, 0.99))',
    '@media (max-width: 860px)': {
      minHeight: '440px',
      padding: '32px 28px 24px',
    },
  },
  authTop: {
    display: 'flex',
    minHeight: '34px',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  authMode: {
    color: '#718092',
    fontSize: '10px',
    fontWeight: 700,
    letterSpacing: '0.18em',
    textTransform: 'uppercase',
  },
  authBody: {
    display: 'flex',
    flex: 1,
    flexDirection: 'column',
    justifyContent: 'center',
    padding: '38px 0 28px',
  },
  authTitle: {
    margin: '0 0 10px !important',
    color: '#122236',
    fontSize: '34px',
    fontWeight: 650,
    letterSpacing: '-0.04em',
  },
  authSubtitle: {
    display: 'block',
    marginBottom: '34px',
    color: '#687789',
    fontSize: '14px',
    lineHeight: 1.7,
  },
  form: {
    width: '100%',
    '& .ant-form-item-label > label': {
      color: '#4f6174',
      fontSize: '12px',
      fontWeight: 650,
      letterSpacing: '0.035em',
    },
    '& .ant-input-affix-wrapper': {
      height: '48px',
      borderRadius: '10px',
      borderColor: '#d8d5cc',
      backgroundColor: 'rgba(255,255,255,0.72)',
      boxShadow: 'none',
    },
    '& .ant-input-affix-wrapper-focused': {
      borderColor: '#176c9c',
      boxShadow: '0 0 0 3px rgba(23,108,156,0.1)',
    },
    '& .ant-input-prefix': {
      marginRight: '10px',
      color: '#7890a2',
    },
  },
  submitButton: {
    width: '100%',
    height: '50px',
    marginTop: '6px',
    border: 0,
    borderRadius: '10px',
    color: '#07111f',
    backgroundColor: '#ef8a4e',
    boxShadow: '0 12px 28px rgba(225, 107, 42, 0.2)',
    fontSize: '14px',
    fontWeight: 700,
    letterSpacing: '0.025em',
    transition:
      'transform 160ms ease, box-shadow 160ms ease, background 160ms ease',
    '&:hover': {
      color: '#07111f !important',
      backgroundColor: '#f49a63 !important',
      boxShadow: '0 16px 34px rgba(225, 107, 42, 0.28)',
      transform: 'translateY(-1px)',
    },
  },
  statusDot: {
    width: '8px',
    height: '8px',
    borderRadius: '50%',
    backgroundColor: '#2f9b6f',
    boxShadow: '0 0 0 4px rgba(47,155,111,0.12)',
  },
  centered: {
    display: 'flex',
    flex: 1,
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '18px',
    textAlign: 'center',
  },
  redirectIcon: {
    display: 'grid',
    width: '58px',
    height: '58px',
    placeItems: 'center',
    borderRadius: '18px',
    color: '#176c9c',
    backgroundColor: 'rgba(23,108,156,0.09)',
    fontSize: '25px',
  },
  authFooter: {
    display: 'flex',
    alignItems: 'center',
    color: '#98a2ad',
    fontSize: '10px',
    fontWeight: 600,
    letterSpacing: '0.1em',
    textTransform: 'uppercase',
  },
}));

type LoginFormValues = LoginByPassword;

const LoginIndex: React.FC = () => {
  const { styles } = useStyles();
  const [oauthConfig, setOauthConfig] = useState<OidcConfig>();
  const [configLoading, setConfigLoading] = useState(true);
  const [configError, setConfigError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [loginError, setLoginError] = useState('');

  const loadAuthConfig = useCallback(async () => {
    setConfigLoading(true);
    setConfigError('');
    try {
      const result = (await getAuthorizeInfo()) as OidcConfig;
      setOauthConfig(result);
    } catch {
      setConfigError(
        getI18nLanguage() === 'en-US'
          ? 'Unable to determine the authentication mode. Please try again.'
          : '无法获取认证方式，请重试。',
      );
    } finally {
      setConfigLoading(false);
    }
  }, []);

  useEffect(() => {
    const token = getToken();
    if (token.access_token) {
      window.location.replace('/workplace');
      return;
    }
    loadAuthConfig();
  }, [loadAuthConfig]);

  useEffect(() => {
    if (!oauthConfig?.enable) {
      return;
    }
    const redirectUri = `${window.location.origin}/oauth/callback`;
    const state = nanoid(20);
    const authorizeUrl =
      `${oauthConfig.issuer.replace(/\/$/, '')}/oauth/authorize` +
      `?redirect_uri=${encodeURIComponent(redirectUri)}` +
      `&client_id=${encodeURIComponent(oauthConfig.clientId)}` +
      `&response_type=code&state=${state}`;
    window.location.replace(authorizeUrl);
  }, [oauthConfig]);

  const handleLogin = async (values: LoginFormValues) => {
    setSubmitting(true);
    setLoginError('');
    try {
      const token = await loginByPassword<AccessTokenResponse>(values);
      addToken(token);
      window.location.replace('/workplace');
    } catch (error) {
      const requestError = error as {
        response?: { data?: { alert?: string; message?: string } };
      };
      setLoginError(
        requestError.response?.data?.alert ||
          (getI18nLanguage() === 'en-US'
            ? 'Incorrect username or password.'
            : '用户名或密码错误。'),
      );
    } finally {
      setSubmitting(false);
    }
  };

  const renderAuthContent = () => {
    if (configLoading) {
      return (
        <div className={styles.centered}>
          <Spin size="large" />
          <Text type="secondary">
            <FormattedMessage id="pages.login.checking" />
          </Text>
        </div>
      );
    }
    if (configError) {
      return (
        <div className={styles.centered}>
          <Alert
            type="error"
            showIcon
            message={configError}
            style={{ width: '100%', textAlign: 'left' }}
          />
          <Button onClick={loadAuthConfig}>
            <FormattedMessage id="pages.login.retry" />
          </Button>
        </div>
      );
    }
    if (oauthConfig?.enable) {
      return (
        <div className={styles.centered}>
          <span className={styles.redirectIcon}>
            <SafetyCertificateOutlined />
          </span>
          <div>
            <Title level={3} style={{ marginBottom: 8 }}>
              <FormattedMessage id="pages.login.oidc.redirecting" />
            </Title>
            <Text type="secondary">
              <FormattedMessage id="pages.login.oidc.description" />
            </Text>
          </div>
          <Spin />
        </div>
      );
    }

    return (
      <>
        <Title className={styles.authTitle}>
          <FormattedMessage id="pages.login.title" />
        </Title>
        <Text className={styles.authSubtitle}>
          <FormattedMessage id="pages.login.subtitle" />
        </Text>
        {loginError && (
          <Alert
            type="error"
            showIcon
            message={loginError}
            style={{ marginBottom: 20 }}
          />
        )}
        <Form<LoginFormValues>
          className={styles.form}
          layout="vertical"
          requiredMark={false}
          onFinish={handleLogin}
        >
          <Form.Item
            name="username"
            label={<FormattedMessage id="pages.login.username" />}
            rules={[
              {
                required: true,
                message:
                  getI18nLanguage() === 'en-US'
                    ? 'Enter your username'
                    : '请输入用户名',
              },
            ]}
          >
            <Input
              autoComplete="username"
              autoFocus
              prefix={<UserOutlined />}
              placeholder={
                getI18nLanguage() === 'en-US'
                  ? 'Username, email or phone'
                  : '用户名、邮箱或手机号码'
              }
            />
          </Form.Item>
          <Form.Item
            name="password"
            label={<FormattedMessage id="pages.login.password" />}
            rules={[
              {
                required: true,
                message:
                  getI18nLanguage() === 'en-US'
                    ? 'Enter your password'
                    : '请输入密码',
              },
            ]}
          >
            <Input.Password
              autoComplete="current-password"
              prefix={<LockOutlined />}
              placeholder={
                getI18nLanguage() === 'en-US'
                  ? 'Enter your password'
                  : '请输入密码'
              }
            />
          </Form.Item>
          <Button
            className={styles.submitButton}
            htmlType="submit"
            loading={submitting}
          >
            <FormattedMessage id="pages.login.submit" />
            {!submitting && <ArrowRightOutlined style={{ marginLeft: 8 }} />}
          </Button>
        </Form>
      </>
    );
  };

  return (
    <div className={styles.page}>
      <div className={styles.orbitalLine} />
      <div className={styles.shell}>
        <section className={styles.brandPanel}>
          <div className={styles.brandTop}>
            <div className={styles.brandRow}>
              <img className={styles.logo} src="/logo.png" alt="KubeKeeper" />
              <div>
                <div
                  style={{
                    fontSize: 17,
                    fontWeight: 700,
                    letterSpacing: '-0.02em',
                  }}
                >
                  KubeKeeper
                </div>
                <div className={styles.kicker}>
                  Control Plane / Secure Access
                </div>
              </div>
            </div>
            <div className={styles.heroTitle}>
              Clusters in focus. Operations in control.
            </div>
            <div className={styles.heroCopy}>
              {getI18nLanguage() === 'en-US'
                ? 'A Kubernetes access, permission, and operations console that brings clusters, identities, and actions into one traceable control plane.'
                : '面向 Kubernetes 的访问、权限与运维控制台。统一接入集群、账户和操作链路，让每一次访问都清晰可追踪。'}
            </div>
          </div>
          <div className={styles.signalList}>
            <div className={styles.signal}>
              <span className={styles.signalValue}>01</span>
              <span className={styles.signalLabel}>Identity</span>
            </div>
            <div className={styles.signal}>
              <span className={styles.signalValue}>02</span>
              <span className={styles.signalLabel}>Access</span>
            </div>
            <div className={styles.signal}>
              <span className={styles.signalValue}>∞</span>
              <span className={styles.signalLabel}>Clusters</span>
            </div>
          </div>
        </section>
        <section className={styles.authPanel}>
          <div className={styles.authTop}>
            <span className={styles.authMode}>
              {oauthConfig?.enable ? 'OIDC Access' : 'Local Access'}
            </span>
            <SelectLang />
          </div>
          <div className={styles.authBody}>{renderAuthContent()}</div>
          <div className={styles.authFooter}>
            <span className={styles.statusDot} style={{ marginRight: 9 }} />
            Protected workspace · Session encrypted
          </div>
        </section>
      </div>
    </div>
  );
};

export default LoginIndex;
