import {
  ArrowRightOutlined,
  LockOutlined,
  SafetyCertificateOutlined,
  UserOutlined,
} from '@ant-design/icons';
import { Alert, Button, Form, Input, Spin, Typography } from 'antd';
import { createStyles } from 'antd-style';
import { nanoid } from 'nanoid';
import React, { useCallback, useEffect, useState } from 'react';
import type {
  AccessTokenResponse,
  LoginByPassword,
  OidcConfig,
} from '@/services/common.d';
import { getAuthorizeInfo, loginByPassword } from '@/services/oauth.api';
import { addToken, getToken } from '@/utils/global';

const { Text, Title } = Typography;
const primaryColor = '#1890ff';

const useStyles = createStyles(() => ({
  page: {
    display: 'grid',
    minHeight: '100vh',
    gridTemplateColumns: 'minmax(0, 1.15fr) minmax(430px, 0.85fr)',
    color: '#1f2d3d',
    backgroundColor: '#f4f7fb',
    fontFamily: '"Avenir Next", "PingFang SC", "Microsoft YaHei", sans-serif',
    '@media (max-width: 900px)': {
      gridTemplateColumns: '1fr',
    },
  },
  visualPanel: {
    position: 'relative',
    minHeight: '100vh',
    overflow: 'hidden',
    backgroundImage:
      "linear-gradient(135deg, rgba(24,144,255,0.12), rgba(255,255,255,0.02) 54%), url('/kube-keeper.png')",
    backgroundPosition: 'center',
    backgroundRepeat: 'no-repeat',
    backgroundSize: 'cover',
    '&::after': {
      position: 'absolute',
      inset: 0,
      background:
        'linear-gradient(180deg, rgba(20, 72, 124, 0.04), rgba(16, 64, 112, 0.12))',
      content: '""',
      pointerEvents: 'none',
    },
    '@media (max-width: 900px)': {
      minHeight: '300px',
      height: '34vh',
      backgroundPosition: 'center 43%',
    },
    '@media (max-width: 520px)': {
      minHeight: '225px',
      height: '28vh',
    },
  },
  brand: {
    position: 'absolute',
    top: '32px',
    left: '38px',
    zIndex: 1,
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    padding: '10px 15px 10px 11px',
    border: '1px solid rgba(255,255,255,0.68)',
    borderRadius: '14px',
    backgroundColor: 'rgba(255,255,255,0.88)',
    boxShadow: '0 10px 28px rgba(35, 82, 126, 0.12)',
    backdropFilter: 'blur(10px)',
    '@media (max-width: 900px)': {
      top: '20px',
      left: '20px',
    },
  },
  logo: {
    width: '38px',
    height: '38px',
    borderRadius: '10px',
    objectFit: 'cover',
  },
  brandName: {
    color: '#153c63',
    fontSize: '16px',
    fontWeight: 700,
    letterSpacing: '-0.02em',
    lineHeight: 1.15,
  },
  loginArea: {
    position: 'relative',
    display: 'flex',
    minHeight: '100vh',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '78px 52px 48px',
    backgroundColor:
      'radial-gradient(circle at 78% 18%, rgba(24,144,255,0.08), transparent 28%), #f4f7fb',
    '@media (max-width: 900px)': {
      minHeight: 'auto',
      alignItems: 'flex-start',
      padding: '0 20px 36px',
      background:
        'radial-gradient(circle at 80% 0%, rgba(24,144,255,0.1), transparent 36%), #f4f7fb',
    },
  },
  loginCard: {
    position: 'relative',
    zIndex: 2,
    width: '100%',
    maxWidth: '440px',
    padding: '42px 44px 32px',
    border: '1px solid #e6edf5',
    borderRadius: '18px',
    backgroundColor: '#ffffff',
    boxShadow:
      '0 24px 64px rgba(31, 65, 102, 0.12), 0 4px 16px rgba(31, 65, 102, 0.05)',
    animation: 'login-rise 420ms cubic-bezier(0.2, 0.75, 0.2, 1) both',
    '@keyframes login-rise': {
      from: { opacity: 0, transform: 'translateY(14px)' },
      to: { opacity: 1, transform: 'translateY(0)' },
    },
    '@media (max-width: 900px)': {
      maxWidth: '470px',
      margin: '-62px auto 0',
      padding: '34px 30px 28px',
    },
    '@media (max-width: 520px)': {
      marginTop: '-48px',
      padding: '30px 22px 24px',
      borderRadius: '16px',
    },
  },
  mobileBrand: {
    display: 'none',
    alignItems: 'center',
    gap: '10px',
    marginBottom: '26px',
    '@media (max-width: 900px)': {
      display: 'flex',
    },
  },
  mobileLogo: {
    width: '34px',
    height: '34px',
    borderRadius: '9px',
  },
  authBody: {
    display: 'flex',
    minHeight: '374px',
    flexDirection: 'column',
    justifyContent: 'center',
    padding: '26px 0 18px',
    '@media (max-width: 900px)': {
      minHeight: '340px',
    },
  },
  authTitle: {
    margin: '0 0 10px !important',
    color: '#162b42',
    fontSize: '32px',
    fontWeight: 650,
    letterSpacing: '-0.035em',
  },
  form: {
    width: '100%',
    '& .ant-form-item-label > label': {
      color: '#44586d',
      fontSize: '12px',
      fontWeight: 650,
      letterSpacing: '0.025em',
    },
    '& .ant-input-affix-wrapper': {
      height: '48px',
      borderRadius: '9px',
      borderColor: '#d9e3ee',
      backgroundColor: '#fbfdff',
      boxShadow: 'none',
    },
    '& .ant-input-affix-wrapper:hover': {
      borderColor: '#8cc8ff',
    },
    '& .ant-input-affix-wrapper-focused': {
      borderColor: primaryColor,
      boxShadow: '0 0 0 3px rgba(24,144,255,0.11)',
    },
    '& .ant-input-prefix': {
      marginRight: '10px',
      color: '#7c93a8',
    },
  },
  submitButton: {
    width: '100%',
    height: '48px',
    marginTop: '6px',
    border: 0,
    borderRadius: '9px',
    color: '#ffffff',
    backgroundColor: primaryColor,
    boxShadow: '0 10px 24px rgba(24,144,255,0.24)',
    fontSize: '14px',
    fontWeight: 650,
    letterSpacing: '0.02em',
    transition:
      'transform 160ms ease, box-shadow 160ms ease, background 160ms ease',
    '&:hover': {
      color: '#ffffff !important',
      backgroundColor: '#40a9ff !important',
      boxShadow: '0 14px 28px rgba(24,144,255,0.3)',
      transform: 'translateY(-1px)',
    },
  },
  centered: {
    display: 'flex',
    minHeight: '338px',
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
    borderRadius: '16px',
    color: primaryColor,
    backgroundColor: 'rgba(24,144,255,0.09)',
    fontSize: '25px',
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
      setConfigError('无法获取认证方式，请重试。');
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
    } catch {
      setLoginError('用户名或密码错误。');
    } finally {
      setSubmitting(false);
    }
  };

  const renderAuthContent = () => {
    if (configLoading) {
      return (
        <div className={styles.centered}>
          <Spin size="large" />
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
          <Button onClick={loadAuthConfig}>重新加载</Button>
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
              正在前往统一认证
            </Title>
            <Text type="secondary">
              当前环境已启用统一身份认证，登录将自动跳转。
            </Text>
          </div>
          <Spin />
        </div>
      );
    }

    return (
      <>
        <Title className={styles.authTitle}>登录控制台</Title>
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
            label="用户名"
            rules={[
              {
                required: true,
                message: '请输入用户名',
              },
            ]}
          >
            <Input
              autoComplete="username"
              autoFocus
              prefix={<UserOutlined />}
              placeholder="用户名、邮箱或手机号码"
            />
          </Form.Item>
          <Form.Item
            name="password"
            label="密码"
            rules={[
              {
                required: true,
                message: '请输入密码',
              },
            ]}
          >
            <Input.Password
              autoComplete="current-password"
              prefix={<LockOutlined />}
              placeholder="请输入密码"
            />
          </Form.Item>
          <Button
            className={styles.submitButton}
            htmlType="submit"
            loading={submitting}
          >
            安全登录
            {!submitting && <ArrowRightOutlined style={{ marginLeft: 8 }} />}
          </Button>
        </Form>
      </>
    );
  };

  return (
    <div className={styles.page}>
      <section className={styles.visualPanel} aria-label="KubeKeeper 平台概览">
        <div className={styles.brand}>
          <img className={styles.logo} src="/logo.png" alt="KubeKeeper" />
          <div>
            <div className={styles.brandName}>KubeKeeper</div>
          </div>
        </div>
      </section>
      <section className={styles.loginArea}>
        <div className={styles.loginCard}>
          <div className={styles.mobileBrand}>
            <img
              className={styles.mobileLogo}
              src="/logo.png"
              alt="KubeKeeper"
            />
            <span className={styles.brandName}>KubeKeeper</span>
          </div>
          <div className={styles.authBody}>{renderAuthContent()}</div>
        </div>
      </section>
    </div>
  );
};

export default LoginIndex;
